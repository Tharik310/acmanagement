import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Supplier from '@/models/Supplier';

export async function GET() {
  try {
    console.log('Connecting to MongoDB for GET suppliers');
    await connectDB();
    console.log('Fetching suppliers from database');
    const suppliers = await Supplier.find({}).sort({ createdAt: -1 });
    console.log('Suppliers fetched successfully:', suppliers.length);
    return NextResponse.json({ success: true, data: suppliers });
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch suppliers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for POST supplier');
    await connectDB();
    const body = await request.json();
    console.log('Request body:', body);
    
    const { name, contact, imageUrl } = body;
    
    // Validate required fields
    if (!name || !contact) {
      return NextResponse.json(
        { success: false, error: 'Name and contact are required' },
        { status: 400 }
      );
    }
    
    // Check if supplier name already exists
    const existingSupplier = await Supplier.findOne({ name });
    if (existingSupplier) {
      return NextResponse.json(
        { success: false, error: 'Supplier name already exists' },
        { status: 400 }
      );
    }
    
    const supplier = new Supplier({
      name,
      contact,
      imageUrl: imageUrl || ''
    });
    
    console.log('Saving new supplier:', supplier);
    await supplier.save();
    console.log('Supplier saved successfully');
    
    return NextResponse.json(
      { success: true, data: supplier },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating supplier:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create supplier' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for PUT supplier');
    await connectDB();
    const body = await request.json();
    console.log('PUT request body:', body);
    
    const { id, ...updateData } = body;
    
    // Validate ID
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Supplier ID is required' },
        { status: 400 }
      );
    }
    
    console.log('Updating supplier with ID:', id, 'and data:', updateData);
    const supplier = await Supplier.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );
    
    if (!supplier) {
      return NextResponse.json(
        { success: false, error: 'Supplier not found' },
        { status: 404 }
      );
    }
    
    console.log('Supplier updated successfully:', supplier);
    return NextResponse.json({ success: true, data: supplier });
  } catch (error) {
    console.error('Error updating supplier:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update supplier' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for DELETE supplier');
    await connectDB();
    const { id } = await request.json();
    console.log('DELETE request for supplier ID:', id);
    
    // Validate ID
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Supplier ID is required' },
        { status: 400 }
      );
    }
    
    const supplier = await Supplier.findByIdAndDelete(id);
    
    if (!supplier) {
      return NextResponse.json(
        { success: false, error: 'Supplier not found' },
        { status: 404 }
      );
    }
    
    console.log('Supplier deleted successfully:', supplier);
    return NextResponse.json({ success: true, message: 'Supplier deleted successfully' });
  } catch (error) {
    console.error('Error deleting supplier:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete supplier' },
      { status: 500 }
    );
  }
}