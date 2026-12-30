import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiFetch } from './api';
import './App.css';

interface AddActiveCustomerProps {
  onClose: () => void;
  onCustomerAdded: () => void;
}

const AddActiveCustomer = ({ onClose, onCustomerAdded }: AddActiveCustomerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contactEmailRef = useRef<HTMLInputElement>(null);
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [dateOnsite, setDateOnsite] = useState('');
  const [dateLeaveSite, setDateLeaveSite] = useState('');
  const [woNumber, setWoNumber] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Neither field is individually required, but at least one must be filled in;
  // keep the custom validity message in sync as either field changes.
  useEffect(() => {
    contactEmailRef.current?.setCustomValidity(
      !contactEmail && !contactPhone ? 'Enter an email address or phone number.' : ''
    );
  }, [contactEmail, contactPhone]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/active-customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone }),
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      onCustomerAdded();
      dialogRef.current?.close();
    } catch (err) {
      console.log(err);
      setError('Failed to add customer');
    }
  };

  return (
    <dialog ref={dialogRef} closedby="any" aria-labelledby="add-customer-title" onClose={onClose}>
      <h2 id="add-customer-title">Add New Customer</h2>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Customer Name*
          <input 
            name="customerName" 
            value={customerName} 
            onChange={(e) => setCustomerName(e.target.value)} 
            required 
            />
        </label>
        <label>
          Location*
          <input 
            name="location" value={location} 
            onChange={(e) => setLocation(e.target.value)} 
            required 
            />
        </label>
        <label>
          Description*
          <input 
            name="description" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            required />
        </label>
        <label>
          Date Onsite
          <input
            type="date"
            name="dateOnsite"
            value={dateOnsite}
            onChange={(e) => setDateOnsite(e.target.value)}
            />
        </label>
        <label>
          Date Leave Site
          <input
            type="date"
            name="dateLeaveSite"
            value={dateLeaveSite}
            onChange={(e) => setDateLeaveSite(e.target.value)}
            />
        </label>
        <label>
          WO #
          <input 
            name="woNumber" value={woNumber} 
            onChange={(e) => setWoNumber(e.target.value)} 
            />
        </label>
        <label>
          Contact Name*
          <input
            name="contactName" value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
            />
        </label>
        <label>
          Contact Email**
          <input
            ref={contactEmailRef}
            type="email"
            name="contactEmail" value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            />
        </label>
        <label>
          Contact Phone**
          <input
            type="tel"
            name="contactPhone" value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            />
        </label>
        <div>
          <button type="submit">Add Customer</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
        </div>
      </form>
      <p>* required field</p>
      <p>** at least one of these must be filled out</p>
    </dialog>
  );
};

export default AddActiveCustomer;
