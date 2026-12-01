import os
import sys
import json
from pathlib import Path
from datetime import datetime

try:
    from PyPDF2 import PdfReader
except ImportError:
    print('请先安装依赖: pip install PyPDF2')
    sys.exit(1)


def search_pdf_files(root_path, extensions=None):
    if extensions is None:
        extensions = ('.pdf',)
    root = Path(root_path).resolve()
    found = []
    for ext in extensions:
        found.extend(root.rglob(f'*{ext}'))
    return sorted(found)


def read_pdf_text(file_path):
    reader = PdfReader(str(file_path))
    pages = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text()
        pages.append({'page': i + 1, 'text': text or '(无文本内容)'})
    meta = reader.metadata
    file_info = {
        'filename': file_path.name,
        'filepath': str(file_path),
        'size_mb': round(file_path.stat().st_size / 1048576, 2),
        'total_pages': len(reader.pages),
        'metadata': {
            'title': meta.title if meta.title else '无',
            'author': meta.author if meta.author else '无',
            'subject': meta.subject if meta.subject else '无',
            'creator': meta.creator if meta.creator else '无',
            'producer': meta.producer if meta.producer else '无',
            'creation_date': str(meta.creation_date) if meta.creation_date else '无',
            'mod_date': str(meta.mod_date) if meta.mod_date else '无',
        },
        'pages': pages,
    }
    return file_info


def read_all_pdfs(search_paths):
    results = {}
    for sp in search_paths:
        sp = sp.strip()
        if not sp:
            continue
        p = Path(sp)
        if p.is_file() and p.suffix.lower() == '.pdf':
            files = [p]
        elif p.is_dir():
            files = search_pdf_files(sp)
        else:
            files = []
        for f in files:
            try:
                info = read_pdf_text(f)
                results[f.stem] = info
            except Exception as e:
                results[f.stem] = {'error': str(e), 'filepath': str(f)}
    return results


def print_summary(results):
    total = len(results)
    success = sum(1 for v in results.values() if 'error' not in v)
    failed = total - success
    print('=' * 70)
    print('  PDF 文件读取结果汇总')
    print('=' * 70)
    print(f'  扫描文件数: {total}')
    print(f'  成功读取:   {success}')
    print(f'  读取失败:   {failed}')
    print('=' * 70)

    for name, info in results.items():
        if 'error' in info:
            print(f'\n[失败] {info.get("filepath", name)}')
            print(f'       错误: {info["error"]}')
        else:
            meta = info['metadata']
            print(f'\n[文件] {info["filename"]}')
            print(f'  路径:   {info["filepath"]}')
            print(f'  大小:   {info["size_mb"]} MB')
            print(f'  页数:   {info["total_pages"]}')
            print(f'  标题:   {meta["title"]}')
            print(f'  作者:   {meta["author"]}')
            print(f'  创建:   {meta["creation_date"]}')
            print(f'  修改:   {meta["mod_date"]}')
            # 显示每页前200字
            for pg in info['pages']:
                preview = pg['text'][:200].replace('\n', ' ')
                print(f'  P{pg["page"]:>3}: {preview}...')


def search_in_pdf(content, keyword):
    matches = []
    for pg in content.get('pages', []):
        if keyword.lower() in pg['text'].lower():
            idx = pg['text'].lower().find(keyword.lower())
            start = max(0, idx - 50)
            end = min(len(pg['text']), idx + len(keyword) + 50)
            context = pg['text'][start:end].replace('\n', ' ')
            matches.append({'page': pg['page'], 'context': context})
    return matches


def main():
    if len(sys.argv) < 2:
        print('用法:')
        print('  python read_pdf.py <路径1> [路径2] ... [选项]')
        print('')
        print('路径可以是文件或文件夹，支持递归搜索所有PDF')
        print('')
        print('选项:')
        print('  --search <关键词>  在PDF中搜索关键词')
        print('  --json             输出JSON格式')
        print('  --quick            仅显示文件摘要，不读取正文')
        print('  --all              扫描全盘PDF文件')
        print('')
        print('示例:')
        print('  python read_pdf.py D:\\Documents')
        print('  python read_pdf.py report.pdf --search 重要')
        print('  python read_pdf.py --all --json')
        print()
        sys.exit(0)

    args = sys.argv[1:]
    paths = []
    search_kw = None
    output_json = False
    quick_mode = False
    scan_all = False

    i = 0
    while i < len(args):
        arg = args[i]
        if arg == '--search' and i + 1 < len(args):
            search_kw = args[i + 1]
            i += 2
        elif arg == '--json':
            output_json = True
            i += 1
        elif arg == '--quick':
            quick_mode = True
            i += 1
        elif arg == '--all':
            scan_all = True
            i += 1
        else:
            paths.append(arg)
            i += 1

    if scan_all:
        drives = []
        for d in 'CDEFGHIJKLMNOPQRSTUVWXYZ':
            drive_path = f'{d}:'
            if Path(drive_path).exists():
                drives.append(drive_path)
        print(f'正在扫描全盘 {drives} ...')
        paths = drives

    if not paths:
        print('请指定至少一个路径')
        sys.exit(1)

    results = read_all_pdfs(paths)

    if output_json:
        # 移除大文本字段以控制输出体积
        json_data = {}
        for name, info in results.items():
            if 'error' not in info:
                json_data[name] = {
                    'filename': info['filename'],
                    'filepath': info['filepath'],
                    'size_mb': info['size_mb'],
                    'total_pages': info['total_pages'],
                    'metadata': info['metadata'],
                }
            else:
                json_data[name] = info
        print(json.dumps(json_data, ensure_ascii=False, indent=2))
    else:
        print_summary(results)
        if search_kw and results:
            for name, info in results.items():
                if 'error' not in info:
                    matches = search_in_pdf(info, search_kw)
                    if matches:
                        print(f'\n--- 关键词 [{search_kw}] 匹配结果 ---')
                        for m in matches:
                            print(f'  第{m["page"]}页: ...{m["context"]}...')


if __name__ == '__main__':
    main()
