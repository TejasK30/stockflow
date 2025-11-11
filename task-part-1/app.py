from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.exc import IntegrityError
import logging
from dotenv import load_dotenv
from pydantic import BaseModel, StringConstraints, PositiveFloat, PositiveInt, ValidationError
from typing import Annotated
import os

load_dotenv()

app = Flask(__name__)

# loading DB credentials
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv("DATABASE_URL")
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

class CreateProductSchema(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    sku: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    price: Annotated[float, PositiveFloat]
    warehouse_id: Annotated[int, PositiveInt]
    initial_quantity: Annotated[int, PositiveInt]

# added models for testing purpose
class Warehouse(db.Model):
    __tablename__ = 'warehouses'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)

class Product(db.Model):
    __tablename__ = 'products'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    sku = db.Column(db.String(50), unique=True, nullable=False)
    price = db.Column(db.Float, nullable=False)
    warehouse_id = db.Column(db.Integer, db.ForeignKey('warehouses.id'), nullable=False)

class Inventory(db.Model):
    __tablename__ = 'inventory'
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    warehouse_id = db.Column(db.Integer, db.ForeignKey('warehouses.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)

@app.route('/api/products', methods=['POST'])
def create_product():
    """
    POST Route to add product in DB.
    fixes applied:
        1. added try catch block for better error handling
        2. data validation using pydantic
        3. database transaction
    """
    # added try-catch block
    try:
        raw_data = request.get_json()

        # data validation
        try:
            data = CreateProductSchema(**raw_data) 
        except ValidationError as e:
            return jsonify({"error": "Invalid input", "details": e.errors()}), 400

        # get warehouse
        warehouse = Warehouse.query.get(data.warehouse_id)
        if not warehouse:
            return jsonify({"error": "Warehouse not found"}), 404

        # add product
        product = Product(
            name=data.name.strip(),
            sku=data.sku.strip().upper(),
            price=float(data.price),
            warehouse_id=data.warehouse_id
        )
        db.session.add(product)
        db.session.flush() # to get product id instead of commiting changes

        inventory = Inventory(
            product_id=product.id,
            warehouse_id=data.warehouse_id,
            quantity=data.initial_quantity
        )
        db.session.add(inventory)
        db.session.commit()

        # return response
        return jsonify({
            "message": "Product created successfully",
            "product_id": product.id,
            "sku": product.sku
        }), 201

    except IntegrityError as e:
        db.session.rollback()
        if 'sku' in str(e).lower():
            return jsonify({"error": "SKU already exists"}), 409
        return jsonify({"error": "Database constraint violation"}), 400

    except Exception as e:
        db.session.rollback()
        logging.error(f"Error creating product: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500


if __name__ == '__main__':
    with app.app_context():
        db.create_all() 
    app.run(debug=True)
