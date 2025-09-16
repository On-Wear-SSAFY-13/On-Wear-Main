import boto3
import os
import requests

from io import BytesIO
from botocore.exceptions import ClientError

from dotenv import load_dotenv

load_dotenv()

S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME")
S3_KEY_ID = os.getenv("S3_KEY_ID")
S3_SECRET_ACCESS_KEY = os.getenv("S3_SECRET_ACCESS_KEY")
S3_REGION = os.getenv("S3_REGION")

BASE_S3_URL = f"https://{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/"


def connect_s3():
    s3 = boto3.client(
        "s3",
        aws_access_key_id=S3_KEY_ID,
        aws_secret_access_key=S3_SECRET_ACCESS_KEY,
        region_name=S3_REGION,
    )
    return s3


def upload_boto(s3, category, id, img_url):
    response = requests.get(img_url)
    response.raise_for_status()

    img = BytesIO(response.content)

    key = f"{category}/{id}.jpg"

    s3url = BASE_S3_URL + key

    try:
        s3.head_object(Bucket=S3_BUCKET_NAME, Key=key)
        return s3url
    except ClientError:
        img.seek(0)
        content_type = response.headers.get("Content-Type")
        s3.upload_fileobj(
            img,
            S3_BUCKET_NAME,
            key,
            ExtraArgs={"ContentType": content_type},
        )
        return s3url
