import { useEffect, useState } from 'react';
import { apiFetch } from './api';
import AddActiveCustomer from './AddActiveCustomer';
import MoveToBilled from './MoveToBilled';
import EditActiveCustomer from './EditActiveCustomer';
import CustomerNotes from './CustomerNotes';

interface ActiveCustomer {
  id: number;
  customer_name: string;
  location: string;
  description: string;
  date_onsite: string;
  date_leave_site: string;
  wo_number: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  total_todos: number;
  completed_todos: number;
}

const ActiveCustomers = () => {
  const [customers, setCustomers] = useState<ActiveCustomer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showMoveToBilled, setShowMoveToBilled] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<ActiveCustomer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchActiveCustomers = async () => {
    try {
      const res = await apiFetch('/active-customers');
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.log(err);
      setError('Failed to load active customers');
    }
  };

  useEffect(() => {
    fetchActiveCustomers();
  }, []);

  if (error) {
    return <p>{error}</p>;
  }

  const term = searchTerm.toLowerCase();
  const filteredCustomers = customers.filter((customer) =>
    [
      customer.customer_name,
      customer.location,
      customer.description,
      customer.wo_number,
      customer.date_onsite,
      customer.date_leave_site,
      customer.contact_name,
      customer.contact_email,
      customer.contact_phone,
    ].some((field) => field?.toLowerCase().includes(term))
  );

  return (
    <>
      <h2 id="active-customers-heading">Active Customers</h2>
      <button onClick={() => setShowAddCustomer(true)}>Add New Customer</button>
      <search>
        <form onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="customer-search" className="visually-hidden">Search Customers</label>
          <input
            id="customer-search"
            name="q"
            type="search"
            className="edit-input"
            placeholder="Search Customers"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>
      </search>
      {showAddCustomer && (
        <AddActiveCustomer
          onClose={() => setShowAddCustomer(false)}
          onCustomerAdded={fetchActiveCustomers}
        />
      )}
      {showMoveToBilled && selectedCustomer && (
        <MoveToBilled
          customer={selectedCustomer}
          onClose={() => setShowMoveToBilled(false)}
          onMoved={fetchActiveCustomers}
        />
      )}
      {showEdit && selectedCustomer && (
          <EditActiveCustomer
            customer={selectedCustomer}
            onClose={() => { setShowEdit(false); fetchActiveCustomers(); }}
            onUpdated={fetchActiveCustomers}
          />
        )}
      {showNotes && selectedCustomer && (
        <CustomerNotes
          customer={selectedCustomer}
          notesPath={`/active-customers/${selectedCustomer.id}/notes`}
          onClose={() => { setShowNotes(false)}}
        />
      )}
      <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="active-customers-heading">
        <table className="active-customers-table">
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Contact Name</th>
              <th>Contact Email</th>
              <th>Contact Phone</th>
              <th>Location</th>
              <th>Description</th>
              <th>Date Onsite</th>
              <th>Date Leave Site</th>
              <th>WO #</th>
              <th>To Do</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.id}>
                <th scope="row">{customer.customer_name}</th>
                <td>{customer.contact_name}</td>
                <td>{customer.contact_email}</td>
                <td>{customer.contact_phone}</td>
                <td>{customer.location}</td>
                <td>{customer.description}</td>
                <td>{customer.date_onsite}</td>
                <td>{customer.date_leave_site}</td>
                <td>{customer.wo_number}</td>
                <td>{customer.completed_todos}/{customer.total_todos}</td>
                <td>
                    <button onClick={() => { setSelectedCustomer(customer); setShowMoveToBilled(true); }}>Billed</button>
                    <button onClick={() => { setSelectedCustomer(customer); setShowEdit(true); }}>Edit/Show To Do List</button>
                    <button onClick={() => { setSelectedCustomer(customer); setShowNotes(true); }}>Notes</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default ActiveCustomers;
