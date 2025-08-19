import hashlib
import json
import time
from typing import Dict, List, Optional
from datetime import datetime

class Block:
    def __init__(self, index: int, previous_hash: str, data: Dict, timestamp: Optional[float] = None):
        self.index = index
        self.previous_hash = previous_hash
        self.timestamp = timestamp or time.time()
        self.data = data
        self.nonce = 0
        self.hash = self.calculate_hash()
        self.difficulty = 4  # Number of leading zeros required for proof of work

    def calculate_hash(self) -> str:
        """
        Calculate the hash of the block using SHA-256
        """
        block_string = json.dumps({
            "index": self.index,
            "previous_hash": self.previous_hash,
            "timestamp": self.timestamp,
            "data": self.data,
            "nonce": self.nonce
        }, sort_keys=True).encode()
        
        return hashlib.sha256(block_string).hexdigest()

    def mine_block(self) -> None:
        """
        Implement proof of work by finding a hash that starts with difficulty number of zeros
        """
        target = "0" * self.difficulty
        while self.hash[:self.difficulty] != target:
            self.nonce += 1
            self.hash = self.calculate_hash()

    def to_dict(self) -> Dict:
        """
        Convert block to dictionary for serialization
        """
        return {
            "index": self.index,
            "previous_hash": self.previous_hash,
            "timestamp": self.timestamp,
            "data": self.data,
            "hash": self.hash,
            "nonce": self.nonce
        }

class Blockchain:
    def __init__(self):
        self.chain: List[Block] = []
        self.difficulty = 4
        self.create_genesis_block()

    def create_genesis_block(self) -> None:
        """
        Create the first block in the chain (Genesis block)
        """
        genesis_block = Block(
            index=0,
            previous_hash="0" * 64,  # 64 zeros as previous hash for genesis block
            data={"message": "Genesis Block"},
            timestamp=time.time()
        )
        genesis_block.mine_block()
        self.chain.append(genesis_block)

    def get_latest_block(self) -> Block:
        """
        Return the most recent block in the chain
        """
        return self.chain[-1]

    def add_block(self, data: Dict) -> Block:
        """
        Add a new block to the chain
        """
        previous_block = self.get_latest_block()
        new_block = Block(
            index=previous_block.index + 1,
            previous_hash=previous_block.hash,
            data=data
        )
        new_block.mine_block()
        self.chain.append(new_block)
        return new_block

    def is_chain_valid(self) -> bool:
        """
        Verify the integrity of the blockchain
        """
        for i in range(1, len(self.chain)):
            current_block = self.chain[i]
            previous_block = self.chain[i-1]

            # Verify current block's hash
            if current_block.hash != current_block.calculate_hash():
                return False

            # Verify chain linkage
            if current_block.previous_hash != previous_block.hash:
                return False

            # Verify proof of work
            if current_block.hash[:self.difficulty] != "0" * self.difficulty:
                return False

        return True

    def replace_chain(self, new_chain: List[Block]) -> bool:
        """
        Replace the current chain with a new one if it's valid and longer
        """
        if len(new_chain) <= len(self.chain):
            return False

        # Verify the new chain
        temp_chain = Blockchain()
        temp_chain.chain = new_chain
        if not temp_chain.is_chain_valid():
            return False

        self.chain = new_chain
        return True

    def get_chain(self) -> List[Dict]:
        """
        Return the entire chain as a list of dictionaries
        """
        return [block.to_dict() for block in self.chain]

    def get_block_by_index(self, index: int) -> Optional[Dict]:
        """
        Retrieve a block by its index
        """
        if 0 <= index < len(self.chain):
            return self.chain[index].to_dict()
        return None

    def get_block_by_hash(self, block_hash: str) -> Optional[Dict]:
        """
        Retrieve a block by its hash
        """
        for block in self.chain:
            if block.hash == block_hash:
                return block.to_dict()
        return None 