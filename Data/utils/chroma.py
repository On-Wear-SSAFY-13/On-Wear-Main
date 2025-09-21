import chromadb
import os

from dotenv import load_dotenv

load_dotenv()

CHROMADB_HOST = os.environ.get("CHROMADB_HOST")
CHROMADB_PORT = os.environ.get("CHROMADB_PORT")

client = chromadb.HttpClient(
    host=CHROMADB_HOST,
    port=CHROMADB_PORT,
)
collection = client.get_or_create_collection("new_products_vector")


def get_results_from_chromadb(user_vec):
    query_vector = user_vec.tolist()
    results = collection.query(
        query_embeddings=[query_vector],
        n_results=100,
    )
    return results
