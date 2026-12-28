import http.server,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(s):
        b=s.rfile.read(int(s.headers['content-length']));open(OUT,'ab').write(b+b'\n');s.send_response(200);s.end_headers()
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8765),H).serve_forever()
