import os
# Agnes AI API 统一配置
# Base URL: https://apihub.agnes-ai.com/v1
AGNES_CONFIG = {
    'BASE_URL': 'https://apihub.agnes-ai.com/v1',
    'MODELS': {
        'agnes-2.0-flash': {'type': 'text', 'desc': '快速文本模型'},
        'agnes-1.5-flash': {'type': 'text', 'desc': '上一代文本模型'},
        'agnes-image-2.0-flash': {'type': 'image', 'endpoint': '/images/generations', 'desc': '文生图+图生图'},
        'agnes-image-2.1-flash': {'type': 'image', 'endpoint': '/images/generations', 'desc': '文生图+图生图增强版'},
        'agnes-video-v2.0': {'type': 'video', 'create_endpoint': '/videos', 'desc': '图生视频/文生视频'},
    },
}
print('OK: ' + str(len(AGNES_CONFIG['MODELS'])) + ' models loaded')