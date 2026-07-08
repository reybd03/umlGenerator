import http.server
import socketserver
import webbrowser
import json
import os
import sys

'''
    TODO: Add more dynamic code instead of static pathing, etc
    wrkdir = sys.argv[n]
'''

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
cwd    = os.getcwd()
wrkdir = os.path.dirname(cwd)

class UMLServerHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    '''
        TODO: Add a method to safely quit on button click
    '''  
    def env_setup(self):
        
        cwd    = os.getcwd()
        wrkdir = os.path.dirname(cwd)

        if 'mermaidDir' in os.listdir(wrkdir):
            wrkdir = os.path.join(wrkdir, 'mermaidDir')
        else:
            try:
                os.makedirs(os.path.join(wrkdir, 'mermaidDir'), exist_ok=True)
                wrkdir = os.path.join(wrkdir, 'mermaidDir')
            except Exception as e:
                print('Something went wrong', e)
                sys.exit(0)


        return wrkdir


    def do_POST(self):
        wrkdir = self.env_setup()
        if self.path == '/api/save':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                filename = data.get('filename', 'diagram.mermaid')
                content = data.get('content', '')
                
                # Sanitize filename
                filename = os.path.basename(filename)
                if not filename.endswith('.mermaid'):
                    filename += '.mermaid'
                
                filepath = os.path.join(DIRECTORY, filename)
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                response = {'status': 'success', 'message': f'Saved as {filename}'}
                self.wfile.write(json.dumps(response).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                response = {'status': 'error', 'message': str(e)}
                self.wfile.write(json.dumps(response).encode('utf-8'))
        else:
            self.send_error(404, "File not found")

    def do_GET(self):  
        
        wrkdir = self.env_setup()

        if self.path == '/api/list':
            try:
                ##
                files = [f for f in os.listdir(wrkdir) if f.endswith('.mermaid')]
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(files).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'status': 'error', 'message': str(e)}).encode('utf-8'))
        elif self.path.startswith('/api/load'):
            try:
                import urllib.parse
                parsed = urllib.parse.urlparse(self.path)
                params = urllib.parse.parse_qs(parsed.query)
                filename = params.get('file', [None])[0]
                
                if not filename:
                    raise ValueError("Filename is required")
                ##
                filename = os.path.basename(filename)
                filepath = os.path.join(wrkdir, filename)
                
                if not os.path.exists(filepath):
                    self.send_response(404)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'status': 'error', 'message': 'File not found'}).encode('utf-8'))
                    return
                
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'content': content}).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'status': 'error', 'message': str(e)}).encode('utf-8'))
        else:
            super().do_GET()

def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), UMLServerHandler) as httpd:
        print(f"UML Diagram Generator started at http://localhost:{PORT}")
        print("Opening browser...")
        
        webbrowser.open(f"http://localhost:{PORT}")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
            sys.exit(0)

if __name__ == '__main__':
    run_server()
