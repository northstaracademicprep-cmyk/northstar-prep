from sympy import *
x,t=symbols('x t'); r=[]
r.append(('u1q1',(16-1)/Rational(3)==5))
f=(x**2-4)/(x**2-x-6); r.append(('u1frq hole',simplify(f.subs(x,-2) if False else (x-2)/(x-3)).subs(x,-2)==Rational(4,5)))
r.append(('u2q3',abs(N(log(20)/log(3))-2.727)<0.001))
r.append(('u2frq b',abs(N(12000*1.03**10)-16126.99)<1))
r.append(('u2frq c',abs(N(log(Rational(5,3))/log(1.03))-17.28)<0.01))
r.append(('u3frq c',cos(2*pi/3)==Rational(-1,2) and Rational(16,3)-Rational(8,3)==Rational(8,3)))
r.append(('u3frq a',(-20*cos(0)+25)==5))
r.append(('u1 slant',simplify((x**2+1)/(x-1)-(x+1+2/(x-1)))==0))
r.append(('u4',simplify(((x/2)**2)-x**2/4)==0 and sqrt(13)**2==13))
print([n for n,ok in r if not ok] or 'ALL PASS')
