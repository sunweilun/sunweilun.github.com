"""Build the two static pages; project articles live in content/posts/."""
from html import escape
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def shell(title, description, body, active, dialog=""):
    home_current = ' aria-current="page"' if active == "home" else ""
    cool_current = ' aria-current="page"' if active == "cool" else ""
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="{escape(description, quote=True)}">
  <meta name="theme-color" content="#10578d">
  <title>{escape(title)}</title>
  <link rel="icon" href="images/bulb.png" type="image/png">
  <link rel="stylesheet" href="assets/site.css">
  <script src="assets/site.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <div id="wrapper">
    <header class="title"><h1><a href="index.html">WEILUN SUN (孙伟伦)</a></h1><p>Graphics, rendering, simulation, and AI</p></header>
    <div class="content">
      <aside class="column-left"><h2>MENU</h2><nav class="menu" aria-label="Main navigation"><a href="index.html"{home_current}>Home</a><a href="cool_stuff.html"{cool_current}>Cool Stuff</a></nav></aside>
      <main class="column-right" id="main">
{body}
      </main>
    </div>
    <footer class="site-footer"><span>Weilun Sun · 2026</span><span><a href="mailto:sunweilunjwilson@gmail.com">Email</a> · <a href="https://github.com/sunweilun">GitHub</a></span></footer>
  </div>
{dialog}
</body>
</html>
'''


HOME = '''
        <section class="intro" aria-labelledby="welcome-title">
          <img class="portrait" src="images/me.jpg" width="449" height="540" alt="Photo of Weilun Sun" fetchpriority="high">
          <div>
            <h2 id="welcome-title">Welcome to my website!</h2>
            <p>Hi, I’m Weilun Sun, a software engineer working on computer graphics, rendering, simulation, computer vision, and AI. I’m currently building AI video-production tools at <a href="https://www.enso-ai.net/">Enso AI</a>.</p>
            <p>Previously, I developed Forma’s core virtual try-on technology and led a small research team at Snap. I received my M.S. in Computer Science from UC Berkeley, where I worked on rendering with <a href="https://cseweb.ucsd.edu/~ravir/">Ravi Ramamoorthi</a> and <a href="https://www2.eecs.berkeley.edu/Faculty/Homepages/yirenng.html">Yi-Ren Ng</a>. Before that, I studied at Tsinghua University and worked with <a href="http://cg.cs.tsinghua.edu.cn/people/~kun/">Kun Xu</a>.</p>
          </div>
        </section>
        <section class="contact-block" aria-labelledby="contact-title">
          <h3 id="contact-title">Contact me</h3>
          <p><a href="mailto:sunweilunjwilson@gmail.com">sunweilunjwilson@gmail.com</a></p>
          <div class="profile-links"><a href="data/CV.pdf">My CV (PDF)</a><a href="https://www.linkedin.com/in/weilun-sun-12349178/">LinkedIn</a><a href="https://github.com/sunweilun">GitHub</a><a href="https://scholar.google.com/citations?user=f_fKey0AAAAJ&hl=en">Google Scholar</a></div>
        </section>
        <p class="fun-note">My projects, experiments, and rendered images live in <a href="cool_stuff.html">Cool Stuff</a>, including my current Unity game, <a href="cool_stuff.html#tekshot">Tekshot</a>.</p>
        <section class="home-section" id="publications" aria-labelledby="publications-title">
          <div class="section-heading"><h2 id="publications-title">Publications</h2><a href="https://scholar.google.com/citations?user=f_fKey0AAAAJ&hl=en">Google Scholar</a></div>
          <article class="publication has-image"><a href="https://datarepo.eng.ucsd.edu/~henrik/papers/fur_bssrdf.pdf#page=11" aria-label="View the source figure"><img src="images/paper/fur.jpg" alt="Fur rendering of a gray animal in an outdoor scene" width="115" height="105"></a><div><h3><a href="https://datarepo.eng.ucsd.edu/~henrik/papers/fur_bssrdf.pdf">A BSSRDF Model for Efficient Rendering of Fur with Global Illumination</a></h3><p>Ling-Qi Yan, <strong>Weilun Sun</strong>, Henrik Wann Jensen, Ravi Ramamoorthi</p><p class="venue">ACM Transactions on Graphics · SIGGRAPH Asia 2017</p></div></article>
          <article class="publication has-image"><a href="https://cseweb.ucsd.edu/~ravir/gdvcm.pdf#page=1" aria-label="View the source figure"><img src="images/paper/gdvcm.jpg" alt="Purple car lit inside a garage" width="115" height="105"></a><div><h3><a href="https://cseweb.ucsd.edu/~ravir/gdvcm.pdf">Gradient-Domain Vertex Connection and Merging</a></h3><p><strong>Weilun Sun</strong>, Xin Sun, Nathan A. Carr, Derek Nowrouzezahrai, Ravi Ramamoorthi</p><p class="venue">Eurographics Symposium on Rendering (EGSR), 2017</p></div></article>
          <article class="publication has-image"><a href="https://arxiv.org/pdf/1605.03557#page=11" aria-label="View the source figure"><img src="images/paper/flow.jpg" alt="Two car views linked by predicted appearance-flow vectors" width="115" height="105"></a><div><h3><a href="https://link.springer.com/chapter/10.1007/978-3-319-46493-0_18">View Synthesis by Appearance Flow</a></h3><p>Ting-Hui Zhou, Shubham Tulsiani, <strong>Wei-Lun Sun</strong>, Jitendra Malik, Alexei A. Efros</p><p class="venue">European Conference on Computer Vision (ECCV), 2016</p></div></article>
          <article class="publication has-image"><a href="https://jamesobrien.com/papers/Manteaux-IDC-2015-11/Manteaux-IDC-2015-11.pdf#page=6" aria-label="View the source figure"><img src="images/paper/cut.jpg" alt="Pop-up kirigami shape cut from a blue sheet" width="115" height="105"></a><div><h3><a href="https://dl.acm.org/citation.cfm?id=2822018">Interactive Detailed Cutting of Thin Sheets</a></h3><p>Pierre-Luc Manteaux, <strong>Wei-Lun Sun</strong>, François Faure, Marie-Paule Cani, James F. O’Brien</p><p class="venue">ACM SIGGRAPH Conference on Motion in Games, 2015</p></div></article>
          <article class="publication has-image"><img src="images/paper/asg_thumb.png" width="115" height="105" loading="lazy" alt="Anisotropic Spherical Gaussians research thumbnail"><div><h3><a href="http://cg.cs.tsinghua.edu.cn/people/~kun/asg/index.htm">Anisotropic Spherical Gaussians</a></h3><p>Kun Xu, <strong>Wei-Lun Sun</strong>, Zhao Dong, Dan-Yong Zhao, Run-Dong Wu, Shi-Min Hu</p><p class="venue">ACM Transactions on Graphics · SIGGRAPH Asia 2013</p></div></article>
          <article class="publication has-image"><img src="images/paper/sketch2scene_thumb.jpg" width="115" height="105" loading="lazy" alt="Sketch2Scene research thumbnail"><div><h3><a href="http://cg.cs.tsinghua.edu.cn/sketch2scene/">Sketch2Scene: Sketch-based Co-retrieval and Co-placement of 3D Models</a></h3><p>Kun Xu, Kang Chen, Hongbo Fu, <strong>Wei-Lun Sun</strong>, Shi-Min Hu</p><p class="venue">ACM Transactions on Graphics · SIGGRAPH 2013</p></div></article>
        </section>
        <details class="home-section earlier-talks"><summary>Presentations</summary><ul><li>Anisotropic Spherical Gaussians — SIGGRAPH Asia Technical Paper, November 22, 2013</li><li>Anisotropic Spherical Gaussians — SIGGRAPH Asia Fast Forward, November 19, 2013</li></ul></details>
'''

LIGHTBOX = '''<dialog class="lightbox" id="lightbox" aria-labelledby="image-title"><div class="lightbox-top"><h2 id="image-title">Rendering study</h2><button type="button" data-close>Close</button></div><img src="images/cool_stuffs/Rendering/vcm_dragon.jpg" alt="Glass dragon rendering"><div class="lightbox-controls"><button type="button" data-previous>Previous</button><span class="lightbox-count" aria-live="polite"></span><button type="button" data-next>Next</button></div></dialog>'''


def build():
    projects = json.loads((ROOT / "content/projects.json").read_text(encoding="utf8"))
    ids = [p["id"] for p in projects]
    if len(set(ids)) != len(ids):
        raise ValueError("Project IDs must be unique")
    tabs = "\n".join(f'<a href="#{escape(p["id"], quote=True)}">{escape(p["title"])}</a>' for p in projects)
    panels = []
    for project in projects:
        posts = []
        for name in project["posts"]:
            path = (ROOT / "content" / name).resolve()
            if not path.is_relative_to((ROOT / "content").resolve()):
                raise ValueError("Post path must stay in content/")
            posts.append(path.read_text(encoding="utf8"))
        content = "\n".join(posts) if posts else '<p class="empty-project">Project notes will live here.</p>'
        panels.append(f'<section class="project-panel" id="{escape(project["id"], quote=True)}"><h3>{escape(project["title"])}</h3><p class="project-description">{escape(project["description"])}</p>{content}</section>')
    cool = '<h2>Cool Stuff</h2><p class="page-intro">Projects, experiments, and things I make for fun.</p><nav class="project-tabs" aria-label="Projects">' + tabs + '</nav>' + "\n".join(panels)
    (ROOT / "index.html").write_text(shell("Weilun Sun", "Weilun Sun: computer graphics, rendering, simulation, AI, and personal projects.", HOME, "home"), encoding="utf8")
    (ROOT / "cool_stuff.html").write_text(shell("Cool Stuff — Weilun Sun", "Projects, rendering experiments, and personal work by Weilun Sun.", cool, "cool", LIGHTBOX), encoding="utf8")
    print(f"Built Home and Cool Stuff with {len(projects)} project tabs")


if __name__ == "__main__":
    build()
