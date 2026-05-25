# SpendWise Frontend

Friendly, modern React frontend for a personal finance API.

## Stack

- React + Vite
- React Router
- Axios
- Responsive CSS

## Features Implemented

- Auth flow UI with login/register on `/auth`
- Token + user storage in `localStorage`
- Protected routes for authenticated pages
- Dashboard with:
  - expense summary
  - income summary
  - net balance
  - category breakdown bars
  - due recurring expenses
- Expenses page:
  - list, create, view, update, delete
  - search, filter, sort
  - friendly validation and errors
- Income page:
  - list, create, view, update, delete
  - search and filters
  - friendly validation and errors
- Recurring expenses page:
  - list, create, view, update, delete
  - due list
  - record recurring expense
  - refresh after recording

## Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Default:

```env
VITE_API_BASE_URL=http://127.0.0.1:3000
```

## Install and Run

```bash
npm install
npm run dev
```

Vite will print a local URL (usually `http://localhost:5173`).

## Project Structure

```text
src/
  main.jsx
  App.jsx
  api/
    client.js
    authApi.js
    expensesApi.js
    incomeApi.js
    recurringExpensesApi.js
  context/
    AuthContext.jsx
  routes/
    ProtectedRoute.jsx
  components/
    Layout.jsx
    Navbar.jsx
    Sidebar.jsx
    SummaryCard.jsx
    EmptyState.jsx
    LoadingSpinner.jsx
    ErrorMessage.jsx
    ConfirmDialog.jsx
    SearchBar.jsx
    FilterPanel.jsx
    SortSelect.jsx
    Modal.jsx
    TransactionForm.jsx
    RecurringExpenseForm.jsx
    CategoryBreakdown.jsx
  pages/
    AuthPage.jsx
    Dashboard.jsx
    ExpensesPage.jsx
    IncomePage.jsx
    RecurringExpensesPage.jsx
  styles/
    index.css
  utils/
    filters.js
    format.js
    summary.js
```
