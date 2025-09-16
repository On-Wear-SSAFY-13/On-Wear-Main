import os
import pymysql

from dotenv import load_dotenv

load_dotenv()

MYSQL_USER = os.getenv("MYSQL_USER")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
MYSQL_URL = os.getenv("MYSQL_URL")
MYSQL_DB_NAME = os.getenv("MYSQL_DB_NAME")
MYSQL_PORT = os.getenv("MYSQL_PORT")


def get_mysql_connection():
    try:
        db = pymysql.connect(
            host=MYSQL_URL.split("//")[-1].split(":")[0],
            user=MYSQL_USER,
            password=MYSQL_PASSWORD,
            database=MYSQL_DB_NAME,
            port=int(MYSQL_PORT),
            cursorclass=pymysql.cursors.DictCursor,
        )

        cursor = db.cursor()

        return db, cursor
    except:
        return None


def execute_query(query, params=None):
    connection_data = get_mysql_connection()
    if connection_data is None:
        return None

    db, cursor = connection_data
    try:
        cursor.execute(query, params)
        db.commit()
        results = cursor.fetchall()
        return results
    except:
        return None
    finally:
        cursor.close()
        db.close()
