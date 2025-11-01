import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Supplier from '@/models/Supplier';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with your credentials
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const formData = await request.formData();
    const supplierId = formData.get('supplierId') as string;
    const file = formData.get('file') as File | null;

    if (!supplierId || !file) {
      return NextResponse.json(
        { success: false, error: 'Missing supplier ID or file' },
        { status: 400 }
      );
    }
    
    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Upload image to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "suppliers", // Optional: organize uploads in a folder
          // You can add more upload options here
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }
          resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    if (!uploadResult || typeof uploadResult !== 'object' || !('secure_url' in uploadResult)) {
        throw new Error('Cloudinary upload failed');
    }

    const imageUrl = (uploadResult as { secure_url: string }).secure_url;
    
    // Update supplier with the new Cloudinary image URL
    const supplier = await Supplier.findByIdAndUpdate(
      supplierId,
      { imageUrl: imageUrl },
      { new: true }
    );
    
    if (!supplier) {
      return NextResponse.json(
        { success: false, error: 'Supplier not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: {
        imageUrl: imageUrl,
        supplier
      }
    });

  } catch (error) {
    console.error('Error uploading supplier image:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}