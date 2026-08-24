# VoiceCart AI - Local Virtual Environment & Web Server
import os
from flask import Flask, send_from_directory

app = Flask(__name__, static_folder='.')

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('.', path)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8888))
    print(f"[+] VoiceCart AI Flask Server running on http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)
