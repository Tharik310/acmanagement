"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

// Updated Type: Removed the 'supplier' field
type TableSetting = {
  _id: string;
  tableNumber: string;
  capacity: number;
  hourlyRate: number;
  createdAt: string;
  updatedAt: string;
};

type Supplier = {
  id: string;
  name: string;
  contact: string;
  imageUrl: string;
};

// A constant for the default rate, since system settings are removed
const DEFAULT_HOURLY_RATE = 30;

export default function SettingsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tables, setTables] = useState<TableSetting[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Table form state - Updated to remove 'supplier'
  const [tableForm, setTableForm] = useState({
    tableNumber: "",
    capacity: 4,
    hourlyRate: DEFAULT_HOURLY_RATE,
  });
  
  // Supplier form state
  const [supplierForm, setSupplierForm] = useState({
    name: "",
    contact: "",
  });
  
  // Supplier image upload and preview state
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<{ [key: string]: string | null }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Fetch data from API
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, authLoading]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tablesRes, suppliersRes] = await Promise.all([
        fetch('/api/table'),
        fetch('/api/supplier')
      ]);
      
      const tablesData = await tablesRes.json();
      const suppliersData = await suppliersRes.json();
      
      if (tablesData.success) {
        setTables(tablesData.data);
      }
      
      if (suppliersData.success) {
        setSuppliers(suppliersData.data.map((s: any) => ({
          id: s._id,
          name: s.name,
          contact: s.contact,
          imageUrl: s.imageUrl || ""
        })));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (tables.some(table => table.tableNumber === tableForm.tableNumber)) {
      alert("Table number already exists");
      return;
    }
    
    try {
      // Body updated to remove 'supplier'
      const res = await fetch('/api/table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber: tableForm.tableNumber,
          capacity: tableForm.capacity,
          hourlyRate: tableForm.hourlyRate,
        })
      });
      
      const data = await res.json();
      if (data.success) {
        fetchData();
        // Form reset state updated
        setTableForm({ tableNumber: "", capacity: 4, hourlyRate: DEFAULT_HOURLY_RATE });
      } else {
        alert(data.error || 'Failed to add table');
      }
    } catch (error) {
      console.error('Error adding table:', error);
      alert('Error adding table');
    }
  };
  
  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (suppliers.some(supplier => supplier.name === supplierForm.name)) {
      alert("Supplier name already exists");
      return;
    }
    
    try {
      const res = await fetch('/api/supplier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplierForm)
      });
      
      const data = await res.json();
      if (data.success) {
        fetchData();
        setSupplierForm({ name: "", contact: "" });
      } else {
        alert(data.error || 'Failed to add supplier');
      }
    } catch (error) {
      console.error('Error adding supplier:', error);
      alert('Error adding supplier');
    }
  };
  
  const handleDeleteTable = async (id: string) => {
    try {
      const res = await fetch('/api/table', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      
      const data = await res.json();
      if (data.success) {
        fetchData();
      } else {
        alert(data.error || 'Failed to delete table');
      }
    } catch (error) {
      console.error('Error deleting table:', error);
      alert('Error deleting table');
    }
  };
  
  const handleDeleteSupplier = async (id: string) => {
    try {
      const res = await fetch('/api/supplier', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      
      const data = await res.json();
      if (data.success) {
        fetchData();
      } else {
        alert(data.error || 'Failed to delete supplier');
      }
    } catch (error) {
      console.error('Error deleting supplier:', error);
      alert('Error deleting supplier');
    }
  };
  
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !selectedSupplierId) return;
    
    const file = e.target.files[0];

    // Create a preview URL for the selected image
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(prev => ({ ...prev, [selectedSupplierId]: previewUrl }));
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('supplierId', selectedSupplierId);
    
    try {
      const res = await fetch('/api/supplier/upload', {
        method: 'POST',
        body: formData
      });
      
      const data = await res.json();
      if (data.success) {
        // Clear the temporary preview after a successful upload
        setImagePreview(prev => ({ ...prev, [selectedSupplierId]: null }));
        fetchData(); 
        alert('Image uploaded successfully');
      } else {
        alert(data.error || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image');
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const triggerFileSelect = (supplierId: string) => {
    setSelectedSupplierId(supplierId);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="mb-4">Please log in as admin to access settings.</p>
          <Link 
            href="/login" 
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">
        <div className="text-xl">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
          <Link 
            href="/" 
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Dashboard
          </Link>
        </div>
        
        {/* Grid layout updated to stack components vertically */}
        <div className="grid grid-cols-1 gap-8">
          {/* Tables Section */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Table Management</h2>
            
            <form onSubmit={handleAddTable} className="mb-6 p-4 border rounded-lg">
              <h3 className="text-xl font-semibold mb-3">Add New Table</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Table Number
                  </label>
                  <input
                    type="text"
                    value={tableForm.tableNumber}
                    onChange={(e) => setTableForm({...tableForm, tableNumber: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                    placeholder="e.g., T001"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Capacity (People)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={tableForm.capacity}
                    onChange={(e) => setTableForm({...tableForm, capacity: parseInt(e.target.value) || 1})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hourly Rate (₹ per person)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={tableForm.hourlyRate}
                    onChange={(e) => setTableForm({...tableForm, hourlyRate: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Default: ₹{DEFAULT_HOURLY_RATE}
                  </p>
                </div>
                
                {/* Supplier field has been removed */}
              </div>
              
              <button
                type="submit"
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Add Table
              </button>
            </form>
            
            <div>
              <h3 className="text-xl font-semibold mb-3">Existing Tables</h3>
              {tables.length === 0 ? (
                <p className="text-gray-500">No tables added yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="py-2 px-4 border-b text-left">Table #</th>
                        <th className="py-2 px-4 border-b text-left">Capacity</th>
                        <th className="py-2 px-4 border-b text-left">Rate (₹/hr/person)</th>
                        {/* Supplier column removed */}
                        <th className="py-2 px-4 border-b text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tables.map((table) => (
                        <tr key={table._id} className="hover:bg-gray-50">
                          <td className="py-2 px-4 border-b">{table.tableNumber}</td>
                          <td className="py-2 px-4 border-b">{table.capacity}</td>
                          <td className="py-2 px-4 border-b">₹{table.hourlyRate}</td>
                          {/* Supplier data cell removed */}
                          <td className="py-2 px-4 border-b">
                            <button
                              onClick={() => handleDeleteTable(table._id)}
                              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
          
          {/* Suppliers Section */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Supplier Management</h2>
            
            <form onSubmit={handleAddSupplier} className="mb-6 p-4 border rounded-lg">
              <h3 className="text-xl font-semibold mb-3">Add New Supplier</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supplier Name
                  </label>
                  <input
                    type="text"
                    value={supplierForm.name}
                    onChange={(e) => setSupplierForm({...supplierForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                    placeholder="e.g., ABC Supplier"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Info
                  </label>
                  <input
                    type="text"
                    value={supplierForm.contact}
                    onChange={(e) => setSupplierForm({...supplierForm, contact: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                    placeholder="e.g., contact@example.com"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Add Supplier
              </button>
            </form>
            
            <div>
              <h3 className="text-xl font-semibold mb-3">Existing Suppliers</h3>
              {suppliers.length === 0 ? (
                <p className="text-gray-500">No suppliers added yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="py-2 px-4 border-b text-left">Name</th>
                        <th className="py-2 px-4 border-b text-left">Contact</th>
                        <th className="py-2 px-4 border-b text-left">Image</th>
                        <th className="py-2 px-4 border-b text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.map((supplier) => (
                        <tr key={supplier.id} className="hover:bg-gray-50">
                          <td className="py-2 px-4 border-b">{supplier.name}</td>
                          <td className="py-2 px-4 border-b">{supplier.contact}</td>
                          <td className="py-2 px-4 border-b">
                            {/* Logic to show preview OR existing image */}
                            {imagePreview[supplier.id] ? (
                              <img 
                                src={imagePreview[supplier.id]!} 
                                alt="Preview" 
                                className="w-12 h-12 object-cover rounded"
                              />
                            ) : supplier.imageUrl ? (
                              <img 
                                src={supplier.imageUrl} 
                                alt={supplier.name} 
                                className="w-12 h-12 object-cover rounded"
                              />
                            ) : (
                              <span className="text-gray-500">No image</span>
                            )}
                          </td>
                          <td className="py-2 px-4 border-b">
                            <button
                              onClick={() => triggerFileSelect(supplier.id)}
                              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 mr-2 mb-1"
                            >
                              Upload
                            </button>
                            <button
                              onClick={() => handleDeleteSupplier(supplier.id)}
                              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Hidden file input for image upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
}