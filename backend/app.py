from flask import Flask, request, jsonify
from blockchain import Blockchain
import json

app = Flask(__name__)
blockchain = Blockchain()

@app.route('/mine', methods=['POST'])
def mine_block():
    """
    Mine a new block with the provided data
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    block = blockchain.add_block(data)
    response = {
        "message": "New block mined!",
        "block": block.to_dict()
    }
    return jsonify(response), 201

@app.route('/chain', methods=['GET'])
def get_chain():
    """
    Return the full blockchain
    """
    response = {
        "chain": blockchain.get_chain(),
        "length": len(blockchain.chain)
    }
    return jsonify(response), 200

@app.route('/block/<int:index>', methods=['GET'])
def get_block(index):
    """
    Get a specific block by index
    """
    block = blockchain.get_block_by_index(index)
    if block is None:
        return jsonify({"error": "Block not found"}), 404
    return jsonify(block), 200

@app.route('/block/hash/<string:block_hash>', methods=['GET'])
def get_block_by_hash(block_hash):
    """
    Get a specific block by hash
    """
    block = blockchain.get_block_by_hash(block_hash)
    if block is None:
        return jsonify({"error": "Block not found"}), 404
    return jsonify(block), 200

@app.route('/validate', methods=['GET'])
def validate_chain():
    """
    Validate the entire blockchain
    """
    is_valid = blockchain.is_chain_valid()
    response = {
        "is_valid": is_valid,
        "length": len(blockchain.chain)
    }
    return jsonify(response), 200

@app.route('/consensus', methods=['POST'])
def consensus():
    """
    Implement consensus mechanism
    """
    data = request.get_json()
    if not data or 'chain' not in data:
        return jsonify({"error": "No chain data provided"}), 400

    new_chain = [Block(**block) for block in data['chain']]
    replaced = blockchain.replace_chain(new_chain)
    
    response = {
        "message": "Chain replaced" if replaced else "Chain not replaced",
        "new_chain": blockchain.get_chain()
    }
    return jsonify(response), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000) 