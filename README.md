# First Stop DSA

A free, interactive course that takes complete beginners from their first Python variable to dynamic programming, with the right LeetCode problems after every lesson.

![Preview](preview.png)

## What's inside

- **40 lessons in 7 stages**, in an order where each one builds on the last
- **Python that runs in the browser**, with a step-through mode that shows every variable change. Nothing to install
- **32 visualizers** where you can type your own input
- **A quiz and a tested exercise** in every lesson, with hints and a solution
- **229 free LeetCode problems** in order, each with a one-line tip, a tick box and a Revisit flag
- **Free videos, articles and practice** from other sites, matched to each lesson
- **A cheat sheet** for recognising patterns and checking running times

Progress is saved in the visitor's own browser. There are no accounts, no ads and no server.

## Put it online with GitHub Pages

1. Create a **public** repository on GitHub, for example `python-dsa`.
2. Set your address, so LinkedIn can show the preview card:
   ```bash
   python3 tools/set_url.py https://YOURNAME.github.io/python-dsa
   ```
3. Push these files to the `main` branch.
4. On GitHub open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
5. After a minute or two your site is live. Before posting, paste the link into LinkedIn's Post Inspector to check the card: https://www.linkedin.com/post-inspector/

## Try it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. An internet connection is needed for Python, fonts and the editor.

## Change it

| To change | Edit |
| --- | --- |
| Lessons, quizzes, exercises | `js/lessons/` |
| Videos, links, cheat sheet | `js/resources.js` |
| Visualizers | `js/viz.js` |
| Colours and layout | `css/style.css` |

It's plain HTML, CSS and JavaScript with no build step. After changing a lesson, check it (needs Node and Python 3):

```bash
python3 tools/test_lessons.py
```

If you change LeetCode numbers, refresh their titles and difficulty:

```bash
python3 tools/build_problems.py
```

## Credits

Python runs through [Pyodide](https://pyodide.org) and the editor is [CodeMirror](https://codemirror.net/5/). Problem titles and difficulty come from the open-source [doocs/leetcode](https://github.com/doocs/leetcode) index. Problems, videos and articles belong to their owners. This project isn't connected to LeetCode or any other linked site.
