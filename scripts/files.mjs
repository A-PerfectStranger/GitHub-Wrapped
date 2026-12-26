import {score} from '../viz/story.js';
export const files = [
  'index.html','style.css','app.js','assets/github.svg','assets/demo.svg',
  'assets/space.woff2','assets/OFL.txt',
  ...score.filter(item=>item.track).map(({track})=>'assets/'+track+'.mp3'),
  'viz/lines.js','viz/summary.js','viz/history.js','viz/remix.js','viz/orb.js','viz/stats.js','viz/timeline.js','viz/story.js','viz/wordcloud.js','viz/spiral.js','viz/galaxy.js','viz/public.js'
];
