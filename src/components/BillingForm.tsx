import { useState } from "react";

type Table = {
  id: string;
  tableNumber: string;
  capacity: number;
  hourlyRate: number;
  supplier: string;
  status: "available" | "occupied";
};

type BillingFormProps = {
  tables: Table[];
  onAddBilling: (billing: { 
    tableId: string; 
    customerName: string; 
    checkIn: string; 
    checkOut: string; 
  }) => void;
};

export default function BillingForm({ tables, onAddBilling }: BillingFormProps) {
  const [tableId, setTableId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tableId && customerName && checkIn && checkOut) {
      onAddBilling({ tableId, customerName, checkIn, checkOut });
      // Reset form
      setTableId("");
      setCustomerName("");
      setCheckIn("");
      setCheckOut("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg">
      <h3 className="text-xl font-semibold mb-3">New Billing</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Table
          </label>
          <select
            value={tableId}
            onChange={(e) => setTableId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Choose a table</option>
            {tables.map((table) => (
              <option key={table.id} value={table.id}>
                Table {table.tableNumber} ({table.capacity} seats)
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Customer Name
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Check In Time
          </label>
          <input
            type="datetime-local"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Check Out Time
          </label>
          <input
            type="datetime-local"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>
      </div>
      
      <button
        type="submit"
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
      >
        Calculate & Save Billing
      </button>
    </form>
  );
}