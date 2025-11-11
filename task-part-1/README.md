# PART 1: Code Review & Debugging

## Issues Identified in Original Code

### 1. **Input Validation Issues**

**Problem:** No validation for required fields or data types

```python
# Original - No validation
data = request.json
product = Product(name=data['name'], ...)
```

**Fix Applied:**

```python
# Added comprehensive validation
class CreateProductSchema(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    sku: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    price: Annotated[float, PositiveFloat]
    warehouse_id: Annotated[int, PositiveInt]
    initial_quantity: Annotated[int, PositiveInt]
```

### 2. **Transaction Management Problems**

**Problem:** Two separate commits could lead to partial data insertion

```python
# Original - Dangerous separate commits
db.session.add(product)
db.session.commit()  # If this succeeds but next fails...
db.session.add(inventory)
db.session.commit()  # ...we get orphaned product
```

**Fix Applied:**

```python
# Single atomic transaction
db.session.begin()
db.session.add(product)
db.session.flush()  # Get ID without committing
db.session.add(inventory)
db.session.commit()  # All or nothing
```

### 3. **Error Handling Missing**

**Problem:** No try-catch blocks, unhandled exceptions crash the app

**Fix Applied:**

```python
try:
    # code logic
    except IntegrityError as e:
        db.session.rollback()
        if 'sku' in str(e).lower():
            return jsonify({"error": "SKU already exists"}), 409
        return jsonify({"error": "Database constraint violation"}), 400

    except Exception as e:
        db.session.rollback()
        logging.error(f"Error creating product: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500
```

### Testing api

## Setup Instructions

### Clone the repository

```bash
git clone https://github.com/TejasK30/stockflow.git
cd task-part-1
```

### Create and activate a virtual environment

```bash
python -m venv venv
# activate the virtual environment
venv\Scripts\activate
```

### Install dependencies

```bash
pip install -r requirements.txt
```

### Create a `.env` file

Create a `.env` file in the root directory and add your database configuration:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

```env
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
```

### Run the Flask app

```bash
python app.py
```

App will start on: `http://localhost:5000`

---

## API Endpoint

### `POST /api/products`

**Request Body**

- example data to test this api

```json
{
  "name": "Example Product",
  "sku": "EX123",
  "price": 149.99,
  "warehouse_id": 1,
  "initial_quantity": 50
}
```
