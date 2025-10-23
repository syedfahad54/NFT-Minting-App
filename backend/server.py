from fastapi import FastAPI, APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
import base64
import aiofiles
from PIL import Image
import io
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging first
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# MongoDB connection (optional - fallback to in-memory storage)
try:
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    mongodb_available = True
    logger.info("MongoDB connection established")
except Exception as e:
    logger.warning(f"MongoDB not available, using in-memory storage: {e}")
    mongodb_available = False
    db = None
    # In-memory storage fallback
    in_memory_storage = {
        'uploaded_files': {},
        'nft_metadata': {},
        'marketplace_listings': {},
        'user_profiles': {}
    }

# Create the main app without a prefix
app = FastAPI(title="NFT Minting Platform", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Ensure upload directory exists
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# Define Models
class NFTMetadata(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    image_url: str
    creator_address: str
    owner_address: Optional[str] = None
    transaction_hash: Optional[str] = None
    token_id: Optional[int] = None
    contract_address: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    network: str = "sepolia"
    burn_transaction_hash: Optional[str] = None
    burned_at: Optional[datetime] = None
    last_transfer_at: Optional[datetime] = None
    status: str = "active"

class NFTMintRequest(BaseModel):
    name: str
    description: str
    creator_address: str

class NFTMintResponse(BaseModel):
    metadata_uri: str
    nft_data: NFTMetadata

class UserNFTsResponse(BaseModel):
    nfts: List[NFTMetadata]
    total_count: int

class UserProfile(BaseModel):
    address: str
    name: Optional[str] = None
    email: Optional[str] = None

# Utility Functions
def optimize_image(image_data: bytes, max_size: tuple = (800, 800), quality: int = 85) -> bytes:
    """Optimize image for web display and IPFS storage"""
    try:
        # Open image with PIL
        image = Image.open(io.BytesIO(image_data))
        
        # Convert to RGB if necessary
        if image.mode in ('RGBA', 'P'):
            image = image.convert('RGB')
        
        # Resize if too large
        image.thumbnail(max_size, Image.Resampling.LANCZOS)
        
        # Save optimized image
        output = io.BytesIO()
        image.save(output, format='JPEG', quality=quality, optimize=True)
        return output.getvalue()
    except Exception as e:
        logger.error(f"Image optimization failed: {e}")
        return image_data

def create_nft_metadata(name: str, description: str, image_url: str, creator_address: str) -> dict:
    """Create standard NFT metadata following OpenSea standards"""
    return {
        "name": name,
        "description": description,
        "image": image_url,
        "external_url": "https://your-nft-platform.com",
        "attributes": [
            {
                "trait_type": "Creator",
                "value": creator_address
            },
            {
                "trait_type": "Creation Date",
                "value": datetime.utcnow().strftime("%Y-%m-%d")
            },
            {
                "trait_type": "Platform",
                "value": "Creative NFT Platform"
            }
        ],
        "creator": creator_address,
        "created_at": datetime.utcnow().isoformat()
    }

# API Routes
@api_router.get("/")
async def root():
    return {"message": "NFT Minting Platform API", "version": "1.0.0"}

@api_router.post("/upload-image")
async def upload_image(file: UploadFile = File(...)):
    """Upload and optimize image for NFT creation"""
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Read file content
        content = await file.read()
        
        # Validate file size (max 10MB)
        if len(content) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB")
        
        # Optimize image
        optimized_image = optimize_image(content)
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
        filename = f"{file_id}.{file_extension}"
        file_path = UPLOAD_DIR / filename
        
        # Save optimized image
        async with aiofiles.open(file_path, 'wb') as f:
            await f.write(optimized_image)
        
        # Convert to base64 for demo storage (in production, use IPFS)
        image_base64 = base64.b64encode(optimized_image).decode('utf-8')
        image_url = f"data:image/jpeg;base64,{image_base64}"
        
        # Store file info in database or in-memory storage
        file_record = {
            "id": file_id,
            "filename": filename,
            "original_name": file.filename,
            "content_type": file.content_type,
            "size": len(optimized_image),
            "image_url": image_url,
            "created_at": datetime.utcnow()
        }

        if mongodb_available:
            await db.uploaded_files.insert_one(file_record)
        else:
            in_memory_storage['uploaded_files'][file_id] = file_record
        
        return {
            "file_id": file_id,
            "image_url": image_url,
            "filename": filename,
            "size": len(optimized_image)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Image upload failed: {e}")
        raise HTTPException(status_code=500, detail="Image upload failed")

@api_router.post("/create-metadata", response_model=NFTMintResponse)
async def create_metadata(
    name: str = Form(...),
    description: str = Form(...),
    creator_address: str = Form(...),
    file_id: str = Form(...)
):
    """Create NFT metadata and prepare for minting"""
    try:
        # Get uploaded file info
        if mongodb_available:
            file_record = await db.uploaded_files.find_one({"id": file_id})
        else:
            file_record = in_memory_storage['uploaded_files'].get(file_id)

        if not file_record:
            raise HTTPException(status_code=404, detail="File not found")
        
        # Create NFT metadata
        nft_data = NFTMetadata(
            name=name,
            description=description,
            image_url=file_record["image_url"],
            creator_address=creator_address,
            owner_address=creator_address  # Initially, creator is the owner
        )
        
        # Create standard metadata format
        metadata = create_nft_metadata(name, description, file_record["image_url"], creator_address)
        
        # Store metadata in database or in-memory storage
        metadata_record = nft_data.dict()
        metadata_record["metadata"] = metadata

        if mongodb_available:
            await db.nft_metadata.insert_one(metadata_record)
        else:
            in_memory_storage['nft_metadata'][nft_data.id] = metadata_record
        
        # In a real app, you would upload to IPFS and return the IPFS hash
        # For demo, we'll create a mock metadata URI
        metadata_uri = f"https://gateway.pinata.cloud/ipfs/{nft_data.id}"
        
        return NFTMintResponse(
            metadata_uri=metadata_uri,
            nft_data=nft_data
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Metadata creation failed: {e}")
        raise HTTPException(status_code=500, detail="Metadata creation failed")

@api_router.post("/update-nft")
async def update_nft_with_blockchain_data(
    metadata_id: str = Form(...),
    transaction_hash: str = Form(...),
    token_id: int = Form(...),
    contract_address: str = Form(...)
):
    """Update NFT record with blockchain transaction data"""
    try:
        # Update NFT record
        if mongodb_available:
            result = await db.nft_metadata.update_one(
                {"id": metadata_id},
                {
                    "$set": {
                        "transaction_hash": transaction_hash,
                        "token_id": token_id,
                        "contract_address": contract_address,
                        "minted_at": datetime.utcnow()
                    }
                }
            )

            if result.matched_count == 0:
                raise HTTPException(status_code=404, detail="NFT metadata not found")

            # Get updated record
            updated_nft = await db.nft_metadata.find_one({"id": metadata_id})
        else:
            if metadata_id not in in_memory_storage['nft_metadata']:
                raise HTTPException(status_code=404, detail="NFT metadata not found")

            # Update in-memory record
            in_memory_storage['nft_metadata'][metadata_id].update({
                "transaction_hash": transaction_hash,
                "token_id": token_id,
                "contract_address": contract_address,
                "minted_at": datetime.utcnow()
            })
            updated_nft = in_memory_storage['nft_metadata'][metadata_id]
        
        return {
            "success": True,
            "message": "NFT updated successfully",
            "nft": NFTMetadata(**updated_nft)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"NFT update failed: {e}")
        raise HTTPException(status_code=500, detail="NFT update failed")

@api_router.post("/burn-nft")
async def burn_nft(
    metadata_id: str = Form(...),
    token_id: int = Form(...),
    transaction_hash: str = Form(...)
):
    """Update NFT record after burning on blockchain"""
    try:
        # Update NFT record with burn information
        result = await db.nft_metadata.update_one(
            {"id": metadata_id},
            {
                "$set": {
                    "burn_transaction_hash": transaction_hash,
                    "burned_at": datetime.utcnow(),
                    "status": "burned"
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="NFT metadata not found")

        return {
            "success": True,
            "message": "NFT burn recorded successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"NFT burn update failed: {e}")
        raise HTTPException(status_code=500, detail="NFT burn update failed")

@api_router.post("/marketplace/list")
async def list_nft_for_sale(
    token_id: int = Form(...),
    price: str = Form(...),
    seller_address: str = Form(...),
    transaction_hash: str = Form(...)
):
    """Record NFT listing for sale"""
    try:
        # Create listing record
        listing_record = {
            "token_id": token_id,
            "price": price,
            "seller_address": seller_address,
            "transaction_hash": transaction_hash,
            "status": "active",
            "created_at": datetime.utcnow()
        }

        await db.marketplace_listings.insert_one(listing_record)

        return {
            "success": True,
            "message": "NFT listed for sale successfully"
        }

    except Exception as e:
        logger.error(f"NFT listing failed: {e}")
        raise HTTPException(status_code=500, detail="NFT listing failed")

@api_router.post("/marketplace/buy")
async def buy_nft_from_marketplace(
    token_id: int = Form(...),
    buyer_address: str = Form(...),
    transaction_hash: str = Form(...)
):
    """Record NFT purchase and update listing"""
    try:
        # Update listing status to sold
        result = await db.marketplace_listings.update_one(
            {"token_id": token_id, "status": "active"},
            {
                "$set": {
                    "buyer_address": buyer_address,
                    "purchase_transaction_hash": transaction_hash,
                    "status": "sold",
                    "sold_at": datetime.utcnow()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Active listing not found")

        # Update NFT ownership in metadata
        await db.nft_metadata.update_one(
            {"token_id": token_id},
            {
                "$set": {
                    "owner_address": buyer_address,
                    "last_transfer_at": datetime.utcnow()
                }
            }
        )

        return {
            "success": True,
            "message": "NFT purchase recorded successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"NFT purchase recording failed: {e}")
        raise HTTPException(status_code=500, detail="NFT purchase recording failed")

@api_router.get("/marketplace/listings")
async def get_marketplace_listings():
    """Get all active marketplace listings"""
    try:
        # Get active listings
        cursor = db.marketplace_listings.find({"status": "active"})
        listings_data = await cursor.to_list(1000)

        # Enrich with NFT metadata
        enriched_listings = []
        for listing in listings_data:
            nft_data = await db.nft_metadata.find_one({"token_id": listing["token_id"]})
            if nft_data:
                enriched_listing = {
                    **listing,
                    "name": nft_data.get("name", "Unknown NFT"),
                    "description": nft_data.get("description", ""),
                    "image_url": nft_data.get("image_url", ""),
                    "creator_address": nft_data.get("creator_address", ""),
                    "contract_address": nft_data.get("contract_address", "")
                }
                enriched_listings.append(enriched_listing)

        return {
            "listings": enriched_listings,
            "total_count": len(enriched_listings)
        }

    except Exception as e:
        logger.error(f"Failed to fetch marketplace listings: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch marketplace listings")

@api_router.get("/nfts/{address}", response_model=UserNFTsResponse)
async def get_user_nfts(address: str):
    """Get all NFTs created by a user address"""
    try:
        # Find all NFTs by creator address
        if mongodb_available:
            cursor = db.nft_metadata.find({"creator_address": address})
            nfts_data = await cursor.to_list(1000)
        else:
            nfts_data = [nft for nft in in_memory_storage['nft_metadata'].values()
                        if nft.get('creator_address') == address]

        # Convert to NFTMetadata objects
        nfts = [NFTMetadata(**nft) for nft in nfts_data]
        
        return UserNFTsResponse(
            nfts=nfts,
            total_count=len(nfts)
        )
        
    except Exception as e:
        logger.error(f"Failed to fetch user NFTs: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch NFTs")

@api_router.get("/nft/{metadata_id}")
async def get_nft_details(metadata_id: str):
    """Get detailed NFT information"""
    try:
        if mongodb_available:
            nft_record = await db.nft_metadata.find_one({"id": metadata_id})
        else:
            nft_record = in_memory_storage['nft_metadata'].get(metadata_id)

        if not nft_record:
            raise HTTPException(status_code=404, detail="NFT not found")

        return NFTMetadata(**nft_record)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch NFT details: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch NFT details")

@api_router.post("/profile")
async def save_user_profile(profile: UserProfile):
    """Save or update user profile"""
    try:
        if mongodb_available:
            await db.user_profiles.update_one(
                {"address": profile.address},
                {"$set": profile.dict()},
                upsert=True
            )
        else:
            in_memory_storage['user_profiles'][profile.address] = profile.dict()
        
        return {"success": True, "message": "Profile saved successfully"}
    except Exception as e:
        logger.error(f"Profile save failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to save profile")

@api_router.get("/profile/{address}")
async def get_user_profile(address: str):
    """Get user profile by address"""
    try:
        if mongodb_available:
            profile = await db.user_profiles.find_one({"address": address})
        else:
            profile = in_memory_storage['user_profiles'].get(address)
        
        if not profile:
            return {"address": address, "name": None, "email": None}
        
        return profile
    except Exception as e:
        logger.error(f"Profile fetch failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch profile")

@api_router.get("/stats")
async def get_platform_stats():
    """Get platform statistics"""
    try:
        if mongodb_available:
            total_nfts = await db.nft_metadata.count_documents({})
            minted_nfts = await db.nft_metadata.count_documents({"token_id": {"$exists": True}})
            total_creators = len(await db.nft_metadata.distinct("creator_address"))
        else:
            all_nfts = list(in_memory_storage['nft_metadata'].values())
            total_nfts = len(all_nfts)
            minted_nfts = len([nft for nft in all_nfts if nft.get('token_id') is not None])
            total_creators = len(set(nft.get('creator_address') for nft in all_nfts if nft.get('creator_address')))
        
        return {
            "total_nfts": total_nfts,
            "minted_nfts": minted_nfts,
            "pending_nfts": total_nfts - minted_nfts,
            "total_creators": total_creators
        }
        
    except Exception as e:
        logger.error(f"Failed to fetch platform stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch statistics")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging (moved to top)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)