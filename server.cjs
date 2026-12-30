require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const client = require('./db/client.cjs');
const { getLoginUrl, getTokenFromCode, requireAuth } = require('./auth.cjs');
const { getActiveCustomers, postActiveCustomers, moveActiveCustomerToBilled, updateActiveCustomer } = require('./db/active-customers.cjs');
const { getBilledCustomers, getBilledCustomerById } = require('./db/billed-customers.cjs');
const { getTodosByActiveCustomerId, createTodo, updateTodoCompleted, deleteTodo } = require('./db/active-customer-todos.cjs');
const { getNotesByActiveCustomerId, createNote } = require('./db/active-customer-notes.cjs');

const app = express();

// MANDATORY once deployed behind Azure's TLS-terminating proxy, so secure cookies and req.secure work
app.set('trust proxy', 1);

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  },
}));

if (process.env.NODE_ENV === 'production') {
  // Serves the built frontend. express.static handles '/' itself (falls
  // back to dist/index.html), so this only needs the later catch-all for
  // other SPA routes like /billedcustomers.
  app.use(express.static(path.join(__dirname, 'dist')));
} else {
  app.get('/', (req, res, next) => {
    res.send('Billing Quest Server');
  })
}

app.get('/auth/login', async (req, res, next) => {
  try {
    const url = await getLoginUrl();
    res.redirect(url);
  } catch (err) {
    next(err);
  }
})

app.get('/auth/redirect', async (req, res, next) => {
  try {
    const response = await getTokenFromCode(req.query.code);
    req.session.user = { name: response.account.name, email: response.account.username };
    res.redirect(process.env.FRONTEND_URL);
  } catch (err) {
    next(err);
  }
})

app.get('/auth/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }
    // Also end the Microsoft session in the browser, or /auth/login will silently
    // re-authenticate via SSO instead of showing a login prompt.
    const logoutUrl = `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/logout?post_logout_redirect_uri=${encodeURIComponent(process.env.FRONTEND_URL)}`;
    res.redirect(logoutUrl);
  });
})

app.get('/auth/me', (req, res) => {
  res.json({ user: req.session.user || null });
})

app.use(['/active-customers', '/billed-customers'], requireAuth);

app.get('/active-customers', async (req, res, next) => {
  try {
    const customers = await getActiveCustomers();
    res.json(customers);
  } catch (err) {
    next(err);
  }
})

app.post('/active-customers', async (req, res, next) => {
  try {
    const { customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone } = req.body;
    const customer = await postActiveCustomers(customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone);
    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
})

app.post('/active-customers/:id/move-to-billed', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { dateBilled } = req.body;
    const billedCustomer = await moveActiveCustomerToBilled(id, dateBilled);
    if (!billedCustomer) {
      return res.status(404).send('Active customer not found');
    }
    res.status(201).json(billedCustomer);
  } catch (err) {
    next(err);
  }
})

app.put('/active-customers/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone } = req.body;
    const customer = await updateActiveCustomer(id, customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone);
    if (!customer) {
      return res.status(404).send('Active customer not found');
    }
    res.json(customer);
  } catch (err) {
    next(err);
  }
})

// Get all to-do items for an active customer
app.get('/active-customers/:id/todos', async (req, res, next) => {
  try {
    const { id } = req.params;
    const todos = await getTodosByActiveCustomerId(id);
    res.json(todos);
  } catch (err) {
    next(err);
  }
})

// Add a new to-do item to an active customer
app.post('/active-customers/:id/todos', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const todo = await createTodo(id, text);
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
})

// Toggle a to-do item's completed status
app.patch('/active-customers/:id/todos/:todoId', async (req, res, next) => {
  try {
    const { todoId } = req.params;
    const { completed } = req.body;
    const todo = await updateTodoCompleted(todoId, completed);
    if (!todo) {
      return res.status(404).send('Todo not found');
    }
    res.json(todo);
  } catch (err) {
    next(err);
  }
})

// Delete a to-do item from an active customer
app.delete('/active-customers/:id/todos/:todoId', async (req, res, next) => {
  try {
    const { todoId } = req.params;
    const todo = await deleteTodo(todoId);
    if (!todo) {
      return res.status(404).send('Todo not found');
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
})

// Retrieve notes for a customer
app.get('/active-customers/:id/notes', async (req, res, next) => {
  try {
    const { id } = req.params;
    const notes = await getNotesByActiveCustomerId(id);
    res.json(notes);
  } catch(err) {
    next(err);
  }
})

// Add new note to a customer
app.post('/active-customers/:id/notes',  async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const note = await createNote(id, text);
    res.status(201).json(note);
  } catch(err) {
    next(err);
  }
})

app.get('/billed-customers', async (req, res, next) => {
  try {
    const customers = await getBilledCustomers();
    res.json(customers);
  } catch (err) {
    next(err);
  }
})

// Retrieve notes for a billed customer (notes live in active_customer_notes,
// keyed by the customer's original active_customer_id)
app.get('/billed-customers/:id/notes', async (req, res, next) => {
  try {
    const { id } = req.params;
    const billedCustomer = await getBilledCustomerById(id);
    if (!billedCustomer) {
      return res.status(404).send('Billed customer not found');
    }
    const notes = await getNotesByActiveCustomerId(billedCustomer.active_customer_id);
    res.json(notes);
  } catch(err) {
    next(err);
  }
})

// Add a new note to a billed customer
app.post('/billed-customers/:id/notes', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const billedCustomer = await getBilledCustomerById(id);
    if (!billedCustomer) {
      return res.status(404).send('Billed customer not found');
    }
    const note = await createNote(billedCustomer.active_customer_id, text);
    res.status(201).json(note);
  } catch(err) {
    next(err);
  }
})

if (process.env.NODE_ENV === 'production') {
  // SPA fallback: any route not already matched above (e.g. /billedcustomers
  // on a direct load/refresh) gets index.html so react-router can take over.
  app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.use((req, res, next) => {
  res.status(404).send('Page Not Found');
})

app.use((err, req, res, next) => {
  res.status(500).send(err);
})

const PORT = process.env.PORT || 3000;
client.connect().then(() => {
  console.log('Connected to the DB');
  app.listen(PORT, () => {
    console.log(`Listening on ${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to connect to the DB', err);
});