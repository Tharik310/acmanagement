import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Settings from '@/models/Settings';

export async function GET() {
  try {
    await connectDB();
    // Get the first settings document or create default settings
    let settings = await Settings.findOne();
    
    // If no settings exist, create default settings
    if (!settings) {
      settings = new Settings({
        companyName: 'AC Hall Management',
        currency: '₹',
        taxRate: 0,
        defaultHourlyRate: 30
      });
      await settings.save();
    }
    
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    
    // Get the first settings document or create new one
    let settings = await Settings.findOne();
    
    if (settings) {
      // Update existing settings
      settings = await Settings.findByIdAndUpdate(
        settings._id,
        body,
        { new: true }
      );
    } else {
      // Create new settings
      settings = new Settings(body);
      await settings.save();
    }
    
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}