"""Run in its own process with a temporary database."""
import os
import sys
import tempfile
import time
from pathlib import Path
import unittest

tmp=tempfile.TemporaryDirectory()
os.environ['ADAPTIVE_DB']=str(Path(tmp.name)/'test.sqlite')
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from accounts import api


class ClassroomTest(unittest.TestCase):
    def test_isolation_and_deadlines(self):
        def user(n,teacher=False):
            return api('register',dict(name=n,password='Temporary-123',teacher=teacher),'')
        a=user('teacher-a',True)
        b=user('teacher-b',True)
        student=user('one')
        other=user('two')
        code=a['code']
        def call(u,path,**data):
            return api(path,dict(code=code,**data),u['ticket'])
        def deny(u,path,**data):
            with self.assertRaises(ValueError):
                call(u,path,**data)
        deny(b,'edit',title='Other class',cover=2)
        deny(student,'post',body='Before joining')
        call(student,'join')
        call(other,'join')
        deny(student,'create',title='Unauthorized',cover=1)
        deny(student,'assign',topic=-1,title='No',due=int(time.time())+86400,kind='Adaptive')
        deny(a,'assign',topic=-1,title='Expired',due=1,kind='Adaptive')
        task=call(a,'assign',title='Test',topic=-1,due=int(time.time())+86400,kind='Adaptive')['rooms'][0]['tasks'][0]
        i=task['id']
        deny(b,'begin',id=i)
        call(student,'begin',id=i)
        deny(student,'answer',id=i,index=1,answer=0)
        for j in range(4):
            t=call(student,'answer',id=i,index=j,answer=0)['rooms'][0]['tasks'][0]
            if j<3:
                self.assertNotIn('key',t['mine']['question'])
            deny(student,'answer',id=i,index=j,answer=0)
        deny(student,'begin',id=i)
        deny(b,'feedback',id=i,learner='one',body='Private')
        call(a,'feedback',id=i,learner='one',body='Private')
        self.assertNotIn('Private',str(call(other,'rooms')))
        self.assertEqual(call(other,'rooms')['rooms'][0]['tasks'][0]['grades'],[])
        self.assertIn('Private',str(call(student,'rooms')))
        self.assertEqual(len(call(a,'rooms')['rooms'][0]['tasks'][0]['grades']),1)
        self.assertEqual(call(b,'rooms')['rooms'][0]['tasks'],[])
        call(student,'logout')
        deny(student,'rooms')

if __name__=='__main__':
    unittest.main()

