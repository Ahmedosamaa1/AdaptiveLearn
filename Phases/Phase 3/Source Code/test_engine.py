import unittest,random
from engine import *
class EngineTests(unittest.TestCase):
    def test_prerequisites(self):
        self.assertEqual(eligible(State((0,0,0,0))),[0,1,2]);self.assertTrue(all(a//3!=3 for a in eligible(State((1,1,0,0)))))
    def test_budget_and_terminal(self):
        self.assertEqual(eligible(State((0,0,0,0),1,1)),[0]);self.assertEqual(eligible(State((2,2,2,2))),[])
    def test_agents_joint_argmax(self):
        s=State((1,0,0,0));p=Policy({s.key():[0,1,2,3,4,5,6,7,8,99,100,101]});self.assertEqual(p.action(s),8)
    def test_q_update(self):
        s=State((0,0,0,0));p=Policy();p.update(s,0,.25,.5,.2,.9);self.assertAlmostEqual(p.values(s)[0],.14)
    def test_transition(self):
        s=State((1,2,2,2),1,2);ns,r,c=transition(s,1,random.Random(5),1,.08,.6,True);self.assertTrue(ns.done);self.assertEqual(ns.budget,0);self.assertAlmostEqual(r,.125-.08*2/16+.6)
    def test_reproducible_training(self):
        for alg in ('Q-Learning','SARSA'):
            p,h=train(alg,1,100,.08);p2,h2=train(alg,1,100,.08);self.assertEqual(p.q,p2.q);self.assertEqual(h,h2);self.assertTrue(p.q)
    def test_explanation_replay(self):
        p,_=train('Q-Learning',1,300,.08);s,_,_=profile(20);e=explain(p,s);self.assertEqual(e['action_id'],p.action(s));cf=e['counterfactual'];
        if cf:
            m=list(s.mastery);m[TOPICS.index(cf['feature'])]=LEVELS.index(cf['to']);self.assertEqual(p.action(State(tuple(m),s.recent,s.budget)),cf['new_action_id']);self.assertNotEqual(e['action_id'],cf['new_action_id'])
    def test_baselines_and_eval(self):
        rows,_=evaluate(Baseline('Fixed'),10,30,.08);self.assertEqual(len(rows),30);self.assertTrue(all(0<=r['final_mastery']<=1 and r['time_used']<=16 for r in rows))
if __name__=='__main__':unittest.main(verbosity=2)
