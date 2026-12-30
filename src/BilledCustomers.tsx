import { useEffect, useState } from 'react';
import { apiFetch } from './api';
import CustomerNotes from './CustomerNotes';

interface BilledCustomer {
  id: number;
  customer_name: string;
  location: string;
  description: string;
  date_onsite: string;
  date_leave_site: string;
  date_billed: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
}

const BilledCustomers = () => {
  const [customers, setCustomers] = useState<BilledCustomer[]>([]);
  const [showNotes, setShowNotes] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<BilledCustomer | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBilledCustomers = async () => {
      try {
        const res = await apiFetch('/billed-customers');
        const data = await res.json();
        setCustomers(data);
      } catch (err) {
        console.log(err);
        setError('Failed to load billed customers');
      }
    };

    fetchBilledCustomers();
  }, []);

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <h2 id="billed-customers-heading">Billed Customers</h2>
        {showNotes && selectedCustomer && (
        <CustomerNotes
          customer={selectedCustomer}
          notesPath={`/billed-customers/${selectedCustomer.id}/notes`}
          onClose={() => { setShowNotes(false)}}
        />
      )}
      <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="billed-customers-heading">
        <table className="billed-customers-table">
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
              <th>Date Billed</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <th scope="row">{customer.customer_name}</th>
                <td>{customer.contact_name}</td>
                <td>{customer.contact_email}</td>
                <td>{customer.contact_phone}</td>
                <td>{customer.location}</td>
                <td>{customer.description}</td>
                <td>{customer.date_onsite}</td>
                <td>{customer.date_leave_site}</td>
                <td>{customer.date_billed}</td>
                <td>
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

export default BilledCustomers;
