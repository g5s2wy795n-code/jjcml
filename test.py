import os
import json
import time
import requests

BASE_URL = "https://apihub.agnes-ai.com/v1"

MODELS = {
    "agnes-2.0-flash": {"type": "text", "desc": "快速文本模型"}
}
