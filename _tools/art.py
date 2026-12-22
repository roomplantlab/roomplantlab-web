def render(out):
 for i,k in enumerate('TSBHMVPDFER'):
  light,dark,bg=[('80bea2','19635e','e3f4ef'),('91b5d7','275b89','e7f2fc'),('abc682','44714a','f2f5e6'),('eeba75','a85e35','fff1de')][i%4]
  s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" width="480" height="360"><path fill="#{bg}" d="M0 0H480V360H0Z"/><circle cx="240" cy="170" r="132" fill="white" opacity=".48"/><ellipse cx="240" cy="296" rx="85" ry="8" fill="#{dark}" opacity=".12"/>'
  for j in range(-2,3):
   angle=j*(20+i%4*5)
   h=160-abs(j)*25+i%3*6
   w=19+i%5*5
   d=f'M0 -19 Q{-w} -45 {-w} -87 Q{-w} -124 0 -{h} Q{w} -124 {w} -87 Q{w} -45 0 -19'
   if k in 'PD':d=f'M-9 0V-{h-25} Q-9 -{h+9} 17 -{h} Q37 -{h} 27 -{h-45} L8 0Z'
   s+=f'<g transform="translate(240 222) rotate({angle})"><path fill="#{dark if j%2 else light}" d="{d}"/><path d="M0 4L0 -{h-21}" stroke="#{dark if not j%2 else light}" stroke-width="3" stroke-linecap="round"/></g>'
   if k in 'FE' and abs(j)<2:s+=f'<circle cx="{240+65*j}" cy="{76+abs(j)*27}" r="18" fill="#fe967d"/><circle cx="{240+65*j}" cy="{76+abs(j)*27}" r="7" fill="#ffe5ae"/>'
  s+='<path fill="#fff" d="M181 218H299L281 293H199Z"/><path fill="#263e60" opacity=".1" d="M181 218H299L295 235H185Z"/><rect x="173" y="211" width="134" height="15" rx="6" fill="white"/></svg>'
  (out/f'assets/type-{k}.svg').write_text(s,encoding='utf-8')
