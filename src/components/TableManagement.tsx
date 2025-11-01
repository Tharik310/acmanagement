"use client";

import { useState, useEffect } from "react";
import TableForm from "@/components/TableForm";
import TableList from "@/components/TableList";
import BillingForm from "@/components/BillingForm";
import BillingList from "@/components/BillingList";

type Table = {
  id: string;
  tableNumber: string;
  capacity: number;
  hourlyRate: number;
  supplier: string;
  status: "available" | "occupied";
};

type Billing = {
  id: string;
  tableId: string;
  tableName: string;
  customerName: string;
  checkIn: string;
  checkOut: string;
  duration: number;
  amount: number;
};

export default function TableManagement() {
  const [tables, setTables] = useState<Table[]>([]);
  const [billings, setBillings] = useState<Billing[]>([]);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedTables = localStorage.getItem("tables");
    const savedBillings = localStorage.getItem("billings");
    
    if (savedTables) {
      setTables(JSON.parse(savedTables));
    }
    
    if (savedBillings) {
      setBillings(JSON.parse(savedBillings));
    }
  }, []);

  // Save data to localStorage whenever tables or billings change
  useEffect(() => {
    localStorage.setItem("tables", JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    localStorage.setItem("billings", JSON.stringify(billings));
  }, [billings]);

  const addTable = (table: Omit<Table, "id" | "status">) => {
    const newTable: Table = {
      ...table,
      id: Date.now().toString(),
      status: "available",
    };
    setTables([...tables, newTable]);
  };

  const addBilling = (billing: { 
    tableId: string; 
    customerName: string; 
    checkIn: string; 
    checkOut: string; 
  }) => {
    // Calculate duration and amount
    const checkInTime = new Date(billing.checkIn);
    const checkOutTime = new Date(billing.checkOut);
    const durationInHours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);
    
    // Find the table to get the hourly rate
    const table = tables.find(t => t.id === billing.tableId);
    const hourlyRate = table ? table.hourlyRate : 0;
    const amount = durationInHours * hourlyRate;
    
    const newBilling: Billing = {
      ...billing,
      id: Date.now().toString(),
      duration: parseFloat(durationInHours.toFixed(2)),
      amount: parseFloat(amount.toFixed(2)),
      tableName: table ? table.tableNumber : "",
    };
    
    setBillings([...billings, newBilling]);
    
    // Update table status to available
    setTables(tables.map(t => 
      t.id === billing.tableId ? {...t, status: "available"} : t
    ));
  };

  const occupyTable = (tableId: string) => {
    setTables(tables.map(table => 
      table.id === tableId ? {...table, status: "occupied"} : table
    ));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Table Management</h2>
        <TableForm onAddTable={addTable} />
        <TableList tables={tables} onOccupyTable={occupyTable} />
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Billing</h2>
        <BillingForm 
          tables={tables.filter(table => table.status === "available")} 
          onAddBilling={addBilling} 
        />
        <BillingList billings={billings} />
      </div>
    </div>
  );
}