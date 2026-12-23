from pathlib import Path
import json,csv
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
import argparse
parser=argparse.ArgumentParser();parser.add_argument('--results',type=Path,default=Path('../Experimental Results'));parser.add_argument('--phase',type=int,choices=[2,3],default=2);args=parser.parse_args(); NAVY='#142C45'; TEAL='#087D83'; BLUE='#5689A6'; GRAY='#9AAAB8'; LIGHT='#E8EEF3'; INK='#25394A'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.spines.top':False,'axes.spines.right':False,'axes.labelcolor':INK,'xtick.color':INK,'ytick.color':INK,'axes.edgecolor':LIGHT,'axes.titleweight':'bold','axes.titlecolor':NAVY,'figure.facecolor':'white','axes.facecolor':'white'})
for p in [args.phase]:
 d=args.results; data=json.loads((d/'summary.json').read_text()); s=data['summary']; names=[x['method'] for x in s]; colors=[GRAY,'#B0C2CD',TEAL,BLUE]
 fig,ax=plt.subplots(figsize=(8.6,3.1)); y=np.arange(4); val=[r['success']*100 for r in s]; ax.barh(y,val,color=colors,height=.54); ax.set_yticks(y,names); ax.invert_yaxis();ax.set_xlim(0,105);ax.set_xlabel('Completion rate (%)');ax.set_xticks(np.arange(0,101,20));ax.grid(axis='x',color=LIGHT,alpha=.9);ax.set_axisbelow(True)
 for i,v in enumerate(val):ax.text(v+1.4,i,f'{v:.1f}%',va='center',color=NAVY,fontweight='bold')
 fig.tight_layout();fig.savefig(d/'completion_comparison.png',dpi=200,bbox_inches='tight');plt.close(fig)
 hist=list(csv.DictReader((d/'learning_curves.csv').open()));fig,ax=plt.subplots(figsize=(8.6,3.1));bin_size=250 if p==2 else 500
 for method,col in [('Q-Learning',TEAL),('SARSA',BLUE)]:
  xx=[]; yy=[]; spreads=[]
  for e in range(bin_size,data['episodes_per_seed']+1,bin_size):
   per=[]
   for seed in data['seeds']:
    rows=[float(r['reward']) for r in hist if r['method']==method and int(r['seed'])==seed and e-bin_size<int(r['episode'])<=e]
    per.append(np.mean(rows))
   xx.append(e);yy.append(np.mean(per));spreads.append(np.std(per,ddof=1) if len(per)>1 else 0)
  ax.plot(xx,yy,lw=2.2,label=method,color=col);ax.fill_between(xx,np.array(yy)-spreads,np.array(yy)+spreads,color=col,alpha=.12)
 ax.grid(color=LIGHT);ax.set_xlabel('Training episode (window end)');ax.set_ylabel('Mean undiscounted reward');ax.legend(frameon=False,loc='lower right');fig.tight_layout();fig.savefig(d/'learning_curve.png',dpi=200,bbox_inches='tight');plt.close(fig)
 fig,ax=plt.subplots(figsize=(8.6,3.2)); groups=['Foundation','Mixed','Advanced'];x=np.arange(3);w=.19
 for i,m in enumerate(names):
  v=[next(r['success']*100 for r in data['groups'] if r['method']==m and r['group']==g) for g in groups];ax.bar(x+(i-1.5)*w,v,width=w,color=colors[i],label=m)
 ax.set_ylim(0,105);ax.set_xticks(x,groups);ax.set_ylabel('Completion (%)');ax.grid(axis='y',color=LIGHT);ax.set_axisbelow(True);ax.legend(ncols=4,frameon=False,loc='upper center',bbox_to_anchor=(.5,1.16),fontsize=9);fig.tight_layout();fig.savefig(d/'learner_groups.png',dpi=200,bbox_inches='tight');plt.close(fig)
