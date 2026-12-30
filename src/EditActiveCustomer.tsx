import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiFetch } from './api';
import ActiveCustomerTodos from './ActiveCustomerTodos';

interface ActiveCustomer {
  id: number;
  customer_name: string;
  location: string;
  description: string;
  date_onsite: string;
  date_leave_site: string;
  wo_number?: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
}

interface EditActiveCustomerProps {
  customer: ActiveCustomer;
  onClose: () => void;
  onUpdated: () => void;
}

const EditActiveCustomer = ({ customer, onClose, onUpdated }: EditActiveCustomerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contactEmailRef = useRef<HTMLInputElement>(null);
  const [customerName, setCustomerName] = useState(customer.customer_name);
  const [location, setLocation] = useState(customer.location);
  const [description, setDescription] = useState(customer.description);
  const [dateOnsite, setDateOnsite] = useState(customer.date_onsite);
  const [dateLeaveSite, setDateLeaveSite] = useState(customer.date_leave_site);
  const [woNumber, setWoNumber] = useState(customer.wo_number ?? '');
  const [contactName, setContactName] = useState(customer.contact_name);
  const [contactEmail, setContactEmail] = useState(customer.contact_email);
  const [contactPhone, setContactPhone] = useState(customer.contact_phone);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    contactEmailRef.current?.setCustomValidity(
      !contactEmail && !contactPhone ? 'Enter an email address or phone number.' : ''
    );
  }, [contactEmail, contactPhone]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/active-customers/${customer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone }),
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      onUpdated();
      dialogRef.current?.close();
    } catch (err) {
      console.log(err);
      setError('Failed to update customer');
    }
  };

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="edit-customer-title" onClose={onClose}>
      <h2 id="edit-customer-title">Edit Customer</h2>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Customer Name
          <input 
            className="edit-input" 
            name="customerName" value={customerName} 
            onChange={(e) => setCustomerName(e.target.value)} 
            required />
        </label>
        <label>
          Location*
          <input 
            className="edit-input" name="location" 
            value={location} onChange={(e) => setLocation(e.target.value)} 
            required 
            />
        </label>
        <label>
          Description*
          <input 
            className="edit-input" 
            name="description" value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            required 
            />
        </label>
        <label>
          Date Onsite
          <input
            className="edit-input"
            type="date"
            name="dateOnsite" value={dateOnsite}
            onChange={(e) => setDateOnsite(e.target.value)}
            />
        </label>
        <label>
          Date Leave Site
          <input
            className="edit-input"
            type="date"
            name="dateLeaveSite"
            value={dateLeaveSite}
            onChange={(e) => setDateLeaveSite(e.target.value)}
            />
        </label>
        <label>
          WO #
          <input 
            className="edit-input" 
            name="woNumber" 
            value={woNumber} 
            onChange={(e) => setWoNumber(e.target.value)} 
            />
        </label>
        <label>
          Contact Name*
          <input
            className="edit-input"
            name="contactName" 
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
            />
        </label>
        <label>
          Contact Email**
          <input
            className="edit-input"
            ref={contactEmailRef}
            type="email"
            name="contactEmail" 
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            />
        </label>
        <label>
          Contact Phone**
          <input
            className="edit-input"
            type="tel"
            name="contactPhone" 
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            />
        </label>
        <div>
          <button type="submit">Save</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
        </div>
      </form>
      <p>* required field</p>
      <p>** at least one of these must be filled out</p>
      <h3>To Do</h3>
      <ActiveCustomerTodos activeCustomerId={customer.id} />
    </dialog>
  )
}

export default EditActiveCustomer;
