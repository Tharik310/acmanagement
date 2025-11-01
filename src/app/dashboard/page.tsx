"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

type Table = {
  _id: string;
  tableNumber: string;
  capacity: number;
  hourlyRate: number;
  supplier: {
    _id: string;
    name: string;
    contact: string;
    imageUrl: string;
  } | null;
  status: "available" | "occupied";
  checkInTime: string | null;
  createdAt: string;
  updatedAt: string;
};

type Billing = {
  _id: string;
  tableId: string;
  tableName: string;
  capacity: number;
  supplier: string;
  supplierName: string;
  checkInTime: string;
  checkOutTime: string;
  duration: number;
  amount: number;
  createdAt: string;
  updatedAt: string;
};

type Supplier = {
  _id: string;
  name: string;
  contact: string;
  imageUrl: string;
};

export default function DashboardPage() {
  const { isAuthenticated } = useAuth();
  const [tables, setTables] = useState<Table[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [billings, setBillings] = useState<Billing[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state for check-in
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [supplier, setSupplier] = useState("");
  
  // --- START OF MODIFICATION: SEPARATE DATE AND TIME STATE ---
  const [checkInDate, setCheckInDate] = useState("");
  const [checkInTime, setCheckInTime] = useState("");
  // --- END OF MODIFICATION ---

  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);

  // Selected table for check-out
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  // --- START OF MODIFICATION: SET CURRENT DATE AND TIME ON INITIAL LOAD ---
  useEffect(() => {
    const now = new Date();
    // Set default date to today in YYYY-MM-DD format
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    setCheckInDate(`${year}-${month}-${day}`);

    // Set default time to current time in HH:MM format
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    setCheckInTime(`${hours}:${minutes}`);

    fetchData();
  }, []);
  // --- END OF MODIFICATION ---

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tablesRes, billingsRes, suppliersRes] = await Promise.all([
        fetch('/api/table'),
        fetch('/api/billing'),
        fetch('/api/supplier')
      ]);
      const tablesData = await tablesRes.json();
      const billingsData = await billingsRes.json();
      const suppliersData = await suppliersRes.json();
      if (tablesData.success) setTables(tablesData.data);
      if (billingsData.success) {
        // --- START OF MODIFICATION: FILTER BILLINGS FOR TODAY ---
        const today = new Date().toISOString().split('T')[0]; // Get YYYY-MM-DD part
        const todaysBillings = billingsData.data.filter((billing: Billing) => 
          billing.checkOutTime.startsWith(today)
        );
        setBillings(todaysBillings);
        // --- END OF MODIFICATION ---
      }
      if (suppliersData.success) setSuppliers(suppliersData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    // --- START OF MODIFICATION: VALIDATE SEPARATE DATE AND TIME ---
    if (!tableNumber || !supplier || !checkInDate || !checkInTime) {
    // --- END OF MODIFICATION ---
      alert("Please fill all fields");
      return;
    }
    try {
      // --- START OF MODIFICATION: COMBINE DATE AND TIME ---
      const combinedCheckInTime = new Date(`${checkInDate}T${checkInTime}`).toISOString();
      // --- END OF MODIFICATION ---

      const existingTable = tables.find(t => t.tableNumber === tableNumber);
      if (existingTable) {
        const res = await fetch('/api/table', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          // --- START OF MODIFICATION: USE COMBINED DATETIME ---
          body: JSON.stringify({ id: existingTable._id, status: 'occupied', checkInTime: combinedCheckInTime, capacity, supplier })
          // --- END OF MODIFICATION ---
        });
        if ((await res.json()).success) fetchData();
      } else {
        const res = await fetch('/api/table', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // --- START OF MODIFICATION: USE COMBINED DATETIME ---
          body: JSON.stringify({ tableNumber, capacity, hourlyRate: 30, supplier, status: 'occupied', checkInTime: combinedCheckInTime })
          // --- END OF MODIFICATION ---
        });
        if ((await res.json()).success) fetchData();
      }
      setTableNumber("");
      setCapacity(2);
      setSupplier("");
      // --- START OF MODIFICATION: RESET DATE AND TIME TO CURRENT ---
      const now = new Date();
      const year = now.getFullYear();
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      setCheckInDate(`${year}-${month}-${day}`);

      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setCheckInTime(`${hours}:${minutes}`);
      // --- END OF MODIFICATION ---
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Error checking in customer');
    }
  };

  const handleCheckOut = async () => {
    if (!selectedTableId) return;
    const table = tables.find(t => t._id === selectedTableId);
    if (!table || !table.checkInTime) return;
    try {
      const checkOutTime = new Date().toISOString();
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId: table._id,
          tableName: table.tableNumber,
          capacity: table.capacity,
          supplier: table.supplier?._id,
          supplierName: table.supplier?.name ?? 'Unknown Supplier',
          checkInTime: table.checkInTime,
          checkOutTime
        })
      });
      if ((await res.json()).success) {
        const updateRes = await fetch('/api/table', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: table._id, status: 'available', checkInTime: null })
        });
        if ((await updateRes.json()).success) {
          fetchData();
          setSelectedTableId(null);
        }
      }
    } catch (error) {
      console.error('Error checking out:', error);
      alert('Error checking out customer');
    }
  };

  const formatDuration = (decimalHours: number) => {
    if (decimalHours < 0) return "0 min";

    const totalMinutes = Math.round(decimalHours * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const parts = [];
    if (hours > 0) {
      parts.push(`${hours} hr`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} min`);
    }
    
    return parts.length > 0 ? parts.join(' ') : "0 min";
  };

  const occupiedTables = tables.filter(table => table.status === "occupied");
  const availableTables = tables.filter(table => table.status === "available");
  
  const selectedSupplier = suppliers.find(s => s._id === supplier);

  if (loading) {
    return <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center"><div className="text-xl">Loading...</div></div>;
  }

  return (
    <>
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">AC Hall Management System</h1>
            <div className="flex space-x-2">
              {isAuthenticated ? (
                <Link href="/settings" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Admin Settings</Link>
              ) : (
                <Link href="/login" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Admin Login</Link>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Check-in Section */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Check-in Customer</h2>
              <form onSubmit={handleCheckIn} className="mb-6 p-4 border rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Table Number</label>
                    <select value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" required>
                      <option value="">Select Table</option>
                      {availableTables.map((table) => (
                        <option key={table._id} value={table.tableNumber}>Table {table.tableNumber} - ₹{table.hourlyRate}/hr/person</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of People</label>
                    <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value) || 1)} className="w-full px-3 py-2 border border-gray-300 rounded-md" required/>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Choose Staff</label>
                    <div
                      onClick={() => setIsSupplierModalOpen(true)}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md cursor-pointer flex items-center bg-white min-h-[42px]"
                    >
                      {selectedSupplier ? (
                        <div className="flex items-center gap-3">
                          {selectedSupplier.imageUrl ? (
                            <img src={selectedSupplier.imageUrl} alt={selectedSupplier.name} className="w-8 h-8 rounded-full object-cover"/>
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="font-bold text-gray-600">{selectedSupplier.name.charAt(0)}</span>
                            </div>
                          )}
                          <span className="font-semibold text-gray-800">{selectedSupplier.name}</span>
                        </div>
                      ) : (
                        <span className="text-gray-500">Click to select a supplier</span>
                      )}
                    </div>
                  </div>
                  {/* --- START OF MODIFICATION: SEPARATE DATE AND TIME INPUTS --- */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check-in Date</label>
                    <input type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" required/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check-in Time</label>
                    <input type="time" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" required/>
                  </div>
                  {/* --- END OF MODIFICATION --- */}
                </div>
                <button type="submit" className="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Check-in Customer</button>
              </form>
            </div>
            
            {/* Occupied Tables Section */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Occupied Tables</h2>
              {occupiedTables.length === 0 ? (
                <p className="text-gray-500">No tables are currently occupied.</p>
              ) : (
                <div className="space-y-4">
                  {occupiedTables.map((table) => (
                    <div 
                      key={table._id} 
                      className={`border rounded-lg p-4 ${
                        selectedTableId === table._id 
                          ? "bg-blue-100 border-blue-300" 
                          : "bg-red-100 border-red-300"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-lg">Table {table.tableNumber}</h4>
                          <p className="text-gray-600">People: {table.capacity}</p>
                          <p className="text-gray-600">Supplier: {table.supplier?.name ?? 'Unknown Supplier'}</p>
                          <p className="text-gray-600">Hourly Rate: ₹{table.hourlyRate} per person</p>
                          <p className="text-gray-600">
                            Expected Cost: ₹{(table.hourlyRate * table.capacity).toFixed(2)} per hour
                          </p>
                          {table.checkInTime && (
                            <p className="text-gray-600">
                              Check-in: {new Date(table.checkInTime).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-red-500 text-white">
                          OCCUPIED
                        </span>
                      </div>
                      <div className="mt-3">
                        <button
                          onClick={() => setSelectedTableId(
                            selectedTableId === table._id ? null : table._id
                          )}
                          className={`px-3 py-1 rounded text-white ${
                            selectedTableId === table._id
                              ? "bg-gray-500 hover:bg-gray-600"
                              : "bg-blue-500 hover:bg-blue-600"
                          }`}
                        >
                          {selectedTableId === table._id ? "Cancel" : "Select for Checkout"}
                        </button>
                        {selectedTableId === table._id && (
                          <button
                            onClick={handleCheckOut}
                            className="ml-2 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                          >
                            Checkout & Generate Bill
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Available Tables Section */}
          <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Available Tables</h2>
            {availableTables.length === 0 ? (
              <p className="text-gray-500">No tables are currently available.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableTables.map((table) => (
                  <div key={table._id} className="border rounded-lg p-4 bg-green-100 border-green-300">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-lg">Table {table.tableNumber}</h4>
                        <p className="text-gray-600">Capacity: {table.capacity} people</p>
                        <p className="text-gray-600">Supplier: {table.supplier?.name ?? 'Unknown Supplier'}</p>
                        <p className="text-gray-600">Hourly Rate: ₹{table.hourlyRate} per person</p>
                        <p className="text-gray-600">
                          Expected Cost: ₹{(table.hourlyRate * table.capacity).toFixed(2)} per hour
                        </p>
                      </div>
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-green-500 text-white">
                        AVAILABLE
                      </span>
                    </div>
                    {table.supplier?.imageUrl && (
                      <div className="mt-2">
                        <img
                          src={table.supplier.imageUrl}
                          alt={table.supplier.name ?? 'Supplier Image'}
                          className="w-16 h-16 object-cover rounded"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* --- START OF MODIFICATION: DISPLAY ONLY TODAY'S BILLING HISTORY --- */}
          {billings.length > 0 && (
            <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Today's Billing History</h2>
              <div className="overflow-x-auto">
          {/* --- END OF MODIFICATION --- */}
                <table className="min-w-full bg-white border border-gray-200">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="py-2 px-4 border-b text-left">Table</th>
                      <th className="py-2 px-4 border-b text-left">People</th>
                      <th className="py-2 px-4 border-b text-left">Supplier</th>
                      <th className="py-2 px-4 border-b text-left">Check-in</th>
                      <th className="py-2 px-4 border-b text-left">Check-out</th>
                      <th className="py-2 px-4 border-b text-left">Duration</th>
                      <th className="py-2 px-4 border-b text-left">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {billings.map((billing) => (
                      <tr key={billing._id} className="hover:bg-gray-50">
                        <td className="py-2 px-4 border-b">Table {billing.tableName}</td>
                        <td className="py-2 px-4 border-b">{billing.capacity}</td>
                        <td className="py-2 px-4 border-b">{billing.supplierName}</td>
                        <td className="py-2 px-4 border-b">
                          {new Date(billing.checkInTime).toLocaleString()}
                        </td>
                        <td className="py-2 px-4 border-b">
                          {new Date(billing.checkOutTime).toLocaleString()}
                        </td>
                        <td className="py-2 px-4 border-b">{formatDuration(billing.duration)}</td>
                        <td className="py-2 px-4 border-b font-semibold">₹{billing.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Supplier Selection Modal */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 transition-opacity duration-300">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-5xl max-h-[90vh] relative flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Select a Supplier</h2>
              <button
                onClick={() => setIsSupplierModalOpen(false)}
                className="text-gray-500 hover:text-gray-800 text-3xl"
              >
                &times;
              </button>
            </div>
            <div className="overflow-y-auto flex-grow">
              {suppliers.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {suppliers.map(s => (
                    <div
                      key={s._id}
                      onClick={() => {
                        setSupplier(s._id);
                        setIsSupplierModalOpen(false);
                      }}
                      className="border rounded-lg p-3 text-center cursor-pointer transition-transform transform hover:scale-105 hover:shadow-lg hover:border-blue-500 flex flex-col items-center"
                    >
                      {s.imageUrl ? (
                        <img
                          src={s.imageUrl}
                          alt={s.name}
                          className="w-32 h-32 object-cover rounded-lg mx-auto shadow-md"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-lg bg-gray-200 flex items-center justify-center mx-auto shadow-md">
                          <span className="text-4xl font-bold text-gray-500">
                            {s.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <p className="mt-3 text-lg font-semibold text-gray-800 break-words">
                        {s.name}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 mt-8">No suppliers available.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}