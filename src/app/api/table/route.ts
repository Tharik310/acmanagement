import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Table from '@/models/Table';
import Supplier from '@/models/Supplier'; // Keep for other functions if needed

// GET function remains the same. It will correctly handle tables with or without a supplier.
export async function GET() {
  try {
    console.log('Connecting to MongoDB for GET tables');
    await connectDB();
    console.log('Fetching tables from database');
    const tables = await Table.find({}).populate('supplier').sort({ createdAt: -1 });
    console.log('Tables fetched successfully:', tables.length);
    return NextResponse.json({ success: true, data: tables });
  } catch (error) {
    console.error('Error fetching tables:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tables' },
      { status: 500 }
    );
  }
}

// --- POST FUNCTION HAS BEEN CORRECTED ---
export async function POST(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for POST table');
    await connectDB();
    const body = await request.json();
    console.log('Request body:', body);
    
    // 1. Removed 'supplier' from the destructured variables
    const { tableNumber, capacity, hourlyRate } = body;
    
    // 2. Removed the check for '!supplier'
    if (!tableNumber || !capacity || hourlyRate === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // 3. Removed the check for an existing supplier, as it's no longer needed.
    
    // Check if table number already exists
    const existingTable = await Table.findOne({ tableNumber });
    if (existingTable) {
      return NextResponse.json(
        { success: false, error: 'Table number already exists' },
        { status: 400 }
      );
    }
    
    // 4. Removed 'supplier' from the new Table object
    const table = new Table({
      tableNumber,
      capacity: parseInt(capacity),
      hourlyRate: parseFloat(hourlyRate),
      status: 'available'
    });
    
    console.log('Saving new table:', table);
    await table.save();
    console.log('Table saved successfully');
    
    // 5. Removed the unnecessary populate call here.
    
    return NextResponse.json(
      { success: true, data: table },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating table:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create table' },
      { status: 500 }
    );
  }
}

// PUT and DELETE functions remain the same.
export async function PUT(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for PUT table');
    await connectDB();
    const body = await request.json();
    console.log('PUT request body:', body);
    
    const { id, capacity, supplier, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Table ID is required' },
        { status: 400 }
      );
    }
    
    const updateObj: any = { ...updateData };
    
    if (capacity !== undefined) {
      updateObj.capacity = parseInt(capacity);
    }
    if (supplier !== undefined) {
      const existingSupplier = await Supplier.findById(supplier);
      if (!existingSupplier) {
        return NextResponse.json(
          { success: false, error: 'Supplier not found' },
          { status: 400 }
        );
      }
      updateObj.supplier = supplier;
    }
    
    console.log('Updating table with ID:', id, 'and data:', updateObj);
    const table = await Table.findByIdAndUpdate(
      id,
      updateObj,
      { new: true }
    ).populate('supplier');
    
    if (!table) {
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    }
    
    console.log('Table updated successfully:', table);
    return NextResponse.json({ success: true, data: table });
  } catch (error) {
    console.error('Error updating table:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update table' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log('Connecting to MongoDB for DELETE table');
    await connectDB();
    const { id } = await request.json();
    console.log('DELETE request for table ID:', id);
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Table ID is required' },
        { status: 400 }
      );
    }
    
    const table = await Table.findByIdAndDelete(id);
    
    if (!table) {
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    }
    
    console.log('Table deleted successfully:', table);
    return NextResponse.json({ success: true, message: 'Table deleted successfully' });
  } catch (error) {
    console.error('Error deleting table:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete table' },
      { status: 500 }
    );
  }
}