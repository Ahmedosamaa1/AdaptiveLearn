"""Optional loopback-only launcher. The portable HTML also works without it."""
import re, json, secrets, subprocess, sys, tempfile, threading, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from results import load_results
ROOT=Path(__file__).resolve().parent.parent
token=secrets.token_urlsafe()
lock=threading.Lock()

class Site(BaseHTTPRequestHandler):
    def send(self,data,mime):
        self.send_response(200)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get('Host')==address and self.path=='/health':
            return self.send(b'AdaptiveLearn-Classroom-1','text/plain')
        if self.headers.get('Host')!=address or self.path!='/':
            return self.send_error(404)
        html=(ROOT/'AdaptiveLearn.html').read_text(encoding='utf8')
        self.send(html.replace('const localToken = null','const localToken='+json.dumps(token)).encode(),'text/html; charset=utf-8')
    def event(self,kind,**data):
        self.wfile.write((json.dumps(dict(event=kind,**data))+'\n').encode())
        self.wfile.flush()

    def do_POST(self):
        if self.path.startswith('/api/'):
            if (self.headers.get('Host')!=address or self.headers.get('Origin')!='http://'+address
                    or self.headers.get('X-Session')!=token):
                return self.send_error(403)
            from accounts import api
            try:
                size=int(self.headers.get('Content-Length',0))
                if not 0<size<=1500000: return self.send_error(413)
                payload=json.loads(self.rfile.read(size))
                if not isinstance(payload,dict): raise ValueError('Invalid request.')
                result=api(self.path[5:],payload,self.headers.get('X-Account',''))
            except ValueError as error:
                result={'error':str(error)}
            return self.send(json.dumps(result).encode(),'application/json')

        if (self.headers.get('Host')!=address or self.headers.get('Origin')!='http://'+address
                or self.headers.get('X-Session')!=token or self.path not in ('/run/2','/run/3')):
            return self.send_error(403)
        if not lock.acquire(False):
            return self.send_error(409)
        try:
            phase=self.path[-1]
            folder=ROOT/'Phases'/('Phase '+phase)/'Source Code'
            self.send_response(200)
            self.send_header('Content-Type','application/x-ndjson')
            self.send_header('Cache-Control','no-store')
            self.send_header('Connection','close')
            self.end_headers()
            self.event('connected',phase=int(phase))
            tests=subprocess.run([sys.executable,'-B','-m','unittest','-q','test_engine'],
                                 cwd=folder,capture_output=True,text=True,timeout=60)
            match=re.search(r'Ran (\d+) tests?',tests.stderr)
            if tests.returncode or not match or not int(match[1]) or 'skipped=' in tests.stderr:
                print(tests.stderr,file=sys.stderr)
                self.event('failed',reason='Engine checks failed. See the Python window.')
                return
            self.event('tests',count=int(match[1]))
            with tempfile.TemporaryDirectory() as out:
                command=[sys.executable,'-B','-u',str(ROOT/'web'/'server.py'),'--worker',phase,out]
                with subprocess.Popen(command,cwd=folder,stdout=subprocess.PIPE,text=True) as child:
                    timer=threading.Timer(240,child.kill)
                    timer.start()
                    try:
                        for line in child.stdout:
                            data=json.loads(line)
                            self.event(data.pop('event'),**data)
                        if child.wait():
                            self.event('failed',reason='Training stopped. See the Python window.')
                            return
                    finally:
                        timer.cancel()
                        if child.poll() is None:
                            child.kill()
                self.event('returning')
                self.event('result',payload=load_results(Path(out),int(phase)))
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):
            pass
        except (OSError,ValueError,subprocess.SubprocessError) as error:
            print(error,file=sys.stderr)
            self.event('failed',reason='Local run failed. Check the Python window.')
        finally:
            lock.release()

def worker():
    phase=int(sys.argv[2])
    sys.path.insert(0,str(ROOT/'Phases'/f'Phase {phase}'/'Source Code'))
    from experiment import run
    def emit(event,**data):
        print(json.dumps(dict(event=event,**data)),flush=True)
    run(phase,Path(sys.argv[3]),progress=emit)

if __name__=='__main__':
    if '--worker' in sys.argv:
        worker()
        sys.exit(0)
    if '--test' not in sys.argv:
        from urllib.request import urlopen
        try:
            with urlopen('http://127.0.0.1:8765/health',timeout=1) as check:
                if check.read(64)==b'AdaptiveLearn-Classroom-1':
                    if '--quiet' not in sys.argv:
                        webbrowser.open('http://127.0.0.1:8765/'+('#classroom' if '--classroom' in sys.argv else ''))
                    sys.exit(0)
        except OSError:
            pass
    with ThreadingHTTPServer(('127.0.0.1',0 if '--test' in sys.argv else 8765),Site) as server:
        address='127.0.0.1:'+str(server.server_port)
        print('http://'+address,flush=True)
        if '--test' not in sys.argv and '--quiet' not in sys.argv:
            webbrowser.open('http://'+address+('/#classroom' if '--classroom' in sys.argv else ''))
        try:
            if '--quiet' in sys.argv:
                import time
                server.timeout=3600
                while True:
                    before=time.monotonic()
                    server.handle_request()
                    if time.monotonic()-before>=3600: break
            else:
                server.serve_forever()
        except KeyboardInterrupt: pass

