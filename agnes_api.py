import os
import json
import time
import requests

BASE_URL = "https://apihub.agnes-ai.com/v1"

# Load API key from config or environment
def get_api_key():
    config_path = os.path.join(os.path.dirname(__file__), '.codex-config', 'agnes-config.json')
    try:
        with open(config_path, 'r', encoding='utf-8') as f:
            config = json.load(f)
            return config.get('key', '')
    except:
        return os.environ.get('AGNES_API_KEY', '')

MODELS = {
    "agnes-2.0-flash": {"type": "text", "max_context": 524288, "max_output": 65536},
    "agnes-image-2.1-flash": {"type": "image", "endpoint": "/images/generations"},
    "agnes-video-v2.0": {"type": "video", "create_endpoint": "/videos"},
}

def chat_completion(prompt, model="agnes-2.0-flash", **kwargs):
    api_key = get_api_key()
    if not api_key:
        return {"error": "No API key found"}
    url = BASE_URL + "/chat/completions"
    headers = {"Authorization": "Bearer " + api_key, "Content-Type": "application/json"}
    body = {"model": model, "messages": [{"role": "user", "content": prompt}], **kwargs}
    resp = requests.post(url, headers=headers, json=body)
    return resp.json()

def generate_image(prompt, model="agnes-image-2.1-flash", size="1024x768", image_urls=None, return_base64=False):
    """Generate image using agnes-image-2.1-flash.
    
    IMPORTANT: response_format must be inside extra_body, NOT at top level.
    For text-to-image Base64: use return_base64=True (top-level param)
    For image-to-image Base64: use extra_body.response_format="b64_json"
    For URL output: use extra_body.response_format="url"
    """
    api_key = get_api_key()
    if not api_key:
        return {"error": "No API key found"}
    url = BASE_URL + "/images/generations"
    headers = {"Authorization": "Bearer " + api_key, "Content-Type": "application/json"}
    body = {"model": model, "prompt": prompt, "size": size}
    if image_urls:
        body["image"] = image_urls
    if return_base64:
        body["return_base64"] = True
    # URL response goes in extra_body
    if not return_base64:
        body["extra_body"] = {"response_format": "url"}
    resp = requests.post(url, headers=headers, json=body)
    return resp.json()

def generate_video(prompt, image_urls=None, mode="ti2vid", 
                   width=1152, height=768, num_frames=121, frame_rate=24, **kwargs):
    """Generate video using agnes-video-v2.0 (asynchronous).
    
    IMPORTANT: num_frames must follow 8n+1 rule and be <= 441.
    Video generation is async - returns video_id for polling.
    """
    api_key = get_api_key()
    if not api_key:
        return {"error": "No API key found"}
    url = BASE_URL + "/videos"
    headers = {"Authorization": "Bearer " + api_key, "Content-Type": "application/json"}
    body = {
        "model": "agnes-video-v2.0",
        "prompt": prompt,
        "height": height,
        "width": width,
        "num_frames": num_frames,
        "frame_rate": frame_rate,
        **kwargs
    }
    if image_urls:
        body["image"] = image_urls
    if mode == "keyframes":
        body["extra_body"] = {"mode": "keyframes"}
    resp = requests.post(url, headers=headers, json=body)
    return resp.json()

def poll_video(video_id, timeout=300, interval=5):
    """Poll for video completion using video_id (recommended method)."""
    api_key = get_api_key()
    if not api_key:
        return {"error": "No API key found"}
    url = "https://apihub.agnes-ai.com/agnesapi?video_id=" + video_id
    headers = {"Authorization": "Bearer " + api_key}
    while True:
        resp = requests.get(url, headers=headers)
        data = resp.json()
        status = data.get("status", "")
        if status == "success":
            return data
        elif status in ["failed", "error"]:
            raise Exception("Video failed: " + str(data))
        print("Status: " + status + ", retry in " + str(interval) + "s...")
        time.sleep(interval)
        timeout -= interval
        if timeout <= 0:
            raise Exception("Timeout waiting for video")

def gen_img_to_vid(image_prompt, video_prompt, model="agnes-image-2.1-flash", size="1024x768", **kwargs):
    """Pipeline: generate image first, then animate to video."""
    print("Step 1: Generating image...")
    img_result = generate_image(image_prompt, model=model, size=size, **kwargs)
    image_url = img_result["data"][0]["url"]
    print("Image generated: " + image_url)
    print("Step 2: Converting image to video...")
    video_result = generate_video(video_prompt, image_urls=[image_url], **kwargs)
    video_id = video_result.get("video_id") or video_result.get("task_id")
    print("Video task created: " + str(video_id))
    print("Step 3: Waiting for video completion...")
    final = poll_video(video_id, **kwargs)
    video_url = final.get("video_url") or final.get("url")
    print("Video completed: " + str(video_url))
    return {"image_url": image_url, "video_url": video_url}
