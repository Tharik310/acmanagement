import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Billing from '@/models/Billing';
import Table from '@/models/Table';
import Supplier from '@/models/Supplier';

export async function GET() {
  try {
    await connectDB();
    const billings = await Billing.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: billings });
  } catch (error) {
    console.error('Error fetching billings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch billings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for POST billing');
    await connectDB();
    const body = await request.json();
    console.log('Billing request body:', body);
    
    const { tableId, tableName, capacity, supplier, checkInTime, checkOutTime } = body;
    
    // Validate required fields
    if (!tableId || !tableName || !capacity || !supplier || !checkInTime || !checkOutTime) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Check if supplier exists
    const existingSupplier = await Supplier.findById(supplier);
    if (!existingSupplier) {
      return NextResponse.json(
        { success: false, error: 'Supplier not found' },
        { status: 400 }
      );
    }
    
    // Calculate duration and amount
    const checkIn = new Date(checkInTime);
    const checkOut = new Date(checkOutTime);
    const durationInHours = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
    
    // Get table to get the hourly rate
    const table = await Table.findById(tableId);
    if (!table) {
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    }
    
    const amount = durationInHours * table.hourlyRate * capacity;
    
    // Create billing record
    const billing = new Billing({
      tableId,
      tableName,
      capacity,
      supplier,
      supplierName: existingSupplier.name, // Store supplier name for display
      checkInTime: checkIn,
      checkOutTime: checkOut,
      duration: parseFloat(durationInHours.toFixed(2)),
      amount: parseFloat(amount.toFixed(2))
    });
    
    console.log('Saving billing record:', billing);
    await billing.save();
    console.log('Billing record saved successfully');
    
    return NextResponse.json(
      { success: true, data: billing },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating billing:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create billing' },
      { status: 500 }
    );
  }
}