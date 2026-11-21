import hashlib
import chromadb

client = chromadb.PersistentClient(path="./chroma_db")  # database stored locally on disk
collection = client.get_or_create_collection(
    name="ragverse_documents"
)  # like a table inside ChromaDB


def store_embeddings(chunks, embeddings, filename):
    if not chunks:
        return  # no text extracted (e.g. a scanned PDF), nothing to store

    # Same text -> same doc_id, so uploading an identical file again
    # overwrites its chunks instead of adding duplicates
    doc_id = hashlib.sha256("".join(chunks).encode("utf-8")).hexdigest()[:16]

    # IDs are unique per document: "a3f9c1..._0", "a3f9c1..._1", ...
    ids = [f"{doc_id}_{i}" for i in range(len(chunks))]

    # Remember which file each chunk came from and where it sits in that file
    metadatas = [
        {"source": filename, "doc_id": doc_id, "chunk_index": i}
        for i in range(len(chunks))
    ]

    if hasattr(embeddings, "tolist"):
        embeddings = embeddings.tolist()  # numpy array -> plain lists for Chroma

    # A new upload with the same filename replaces the old version's chunks
    # (upload.py also overwrites the file in uploads/, so both stay in sync)
    collection.delete(where={"source": filename})

    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas,
    )