"""
Security utilities for encrypting sensitive data
"""
from cryptography.fernet import Fernet
import os
import base64
from hashlib import sha256

# Generate or load encryption key
# In production, store this securely in environment variables or a key management system
ENCRYPTION_KEY = os.getenv("ENCRYPTION_KEY", Fernet.generate_key().decode())

# Ensure key is bytes
if isinstance(ENCRYPTION_KEY, str):
    # Create deterministic key from string (for development)
    key = base64.urlsafe_b64encode(sha256(ENCRYPTION_KEY.encode()).digest())
else:
    key = ENCRYPTION_KEY

cipher = Fernet(key)


def encrypt_sensitive_data(data: str) -> str:
    """
    Encrypt sensitive data like Aadhaar numbers and bank account numbers
    
    Args:
        data: Plain text data to encrypt
    
    Returns:
        Encrypted data as string
    """
    if not data:
        return data
    
    encrypted = cipher.encrypt(data.encode())
    return encrypted.decode()


def decrypt_sensitive_data(encrypted_data: str) -> str:
    """
    Decrypt sensitive data
    
    Args:
        encrypted_data: Encrypted data string
    
    Returns:
        Decrypted plain text
    """
    if not encrypted_data:
        return encrypted_data
    
    try:
        decrypted = cipher.decrypt(encrypted_data.encode())
        return decrypted.decode()
    except Exception:
        # If decryption fails, return as is (for backward compatibility with unencrypted data)
        return encrypted_data


def mask_aadhaar(aadhaar: str) -> str:
    """
    Mask Aadhaar number for display (show only last 4 digits)
    
    Args:
        aadhaar: Full Aadhaar number
    
    Returns:
        Masked Aadhaar (XXXX XXXX 1234)
    """
    if not aadhaar or len(aadhaar) < 4:
        return "XXXX XXXX XXXX"
    
    return f"XXXX XXXX {aadhaar[-4:]}"


def mask_account_number(account: str) -> str:
    """
    Mask bank account number for display
    
    Args:
        account: Full account number
    
    Returns:
        Masked account (XXXXXX1234)
    """
    if not account or len(account) < 4:
        return "XXXXXXXXXX"
    
    return f"{'X' * (len(account) - 4)}{account[-4:]}"


def validate_aadhaar(aadhaar: str) -> bool:
    """
    Validate Aadhaar number format
    
    Args:
        aadhaar: Aadhaar number to validate
    
    Returns:
        True if valid, False otherwise
    """
    # Remove spaces
    aadhaar = aadhaar.replace(" ", "")
    
    # Should be exactly 12 digits
    if len(aadhaar) != 12:
        return False
    
    # Should contain only digits
    if not aadhaar.isdigit():
        return False
    
    return True


def validate_ifsc(ifsc: str) -> bool:
    """
    Validate IFSC code format
    
    Args:
        ifsc: IFSC code to validate
    
    Returns:
        True if valid, False otherwise
    """
    # IFSC format: First 4 alpha, 5th is 0, last 6 alphanumeric
    # Example: SBIN0001234
    
    if len(ifsc) != 11:
        return False
    
    # First 4 should be alphabets
    if not ifsc[:4].isalpha():
        return False
    
    # 5th should be 0
    if ifsc[4] != '0':
        return False
    
    # Last 6 should be alphanumeric
    if not ifsc[5:].isalnum():
        return False
    
    return True


def sanitize_input(data: str) -> str:
    """
    Sanitize user input to prevent injection attacks
    
    Args:
        data: User input string
    
    Returns:
        Sanitized string
    """
    if not data:
        return data
    
    # Remove common injection patterns
    dangerous_chars = ['<', '>', '"', "'", ';', '{', '}', '|', '\\']
    
    sanitized = data
    for char in dangerous_chars:
        sanitized = sanitized.replace(char, '')
    
    return sanitized.strip()
