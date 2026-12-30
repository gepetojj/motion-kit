# Motion Kit

An agent skill that makes **original motion graphics films** (launch films, feature demos, promos, teasers, loops) in [Remotion](https://remotion.dev), from a brief to the finished file.

It gives a coding agent what it usually lacks for this work: a director's method, motion values measured frame by frame on nine real launch films, a kit of components, and checks that refuse a film nobody looked at.

## Samples

Made by an agent with this skill and rendered in Remotion. Click one to watch the whole film. The first has sound, made with ElevenLabs and placed with the skill's own mixing tool; the others are silent.

<table>
<tr>
<td colspan="2" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/spark-malu.mp4"><img src="samples/spark-malu.webp" alt="Spark CRM: Malu" width="100%"></a><br><b>Spark CRM: Malu.</b> The product draws each agent's face from its name, so typing "Malu" letter by letter brings her to life. Drawn, with one shot in 3D. <b>With sound.</b> 16:9, 46 s</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/leafmark.mp4"><img src="samples/leafmark.webp" alt="Leafmark" width="100%"></a><br><b>Leafmark.</b> An app that keeps the lines you underline in paper books. One pencil line is the whole film. Drawn, no 3D. 16:9, 21 s</td>
<td width="50%" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/domino.mp4"><img src="samples/domino.webp" alt="Farol" width="100%"></a><br><b>Farol.</b> Monitoring that finds the fault before the customer complains: dominoes in the light of a lighthouse. 3D. 16:9, 15 s</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/compasso.mp4"><img src="samples/compasso.webp" alt="Compasso" width="100%"></a><br><b>Compasso.</b> Scheduling for pilates studios: a place opens at 17:42 and is taken at 17:44. 3D, light ground. 16:9, 19 s</td>
<td width="50%" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/spark-pix.mp4"><img src="samples/spark-pix.webp" alt="Spark CRM: from Pix to commission" width="100%"></a><br><b>Spark CRM: from Pix to commission.</b> One payment receipt walks through the sale, the approval and the commission. Interface under a lens. 16:9, 20 s</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/cume.mp4"><img src="samples/cume.webp" alt="Serra Alta" width="100%"></a><br><b>Serra Alta.</b> Coffee grown at 1,200 metres: the mountains are the ground coffee in the cup. 3D. 4:5, 14 s</td>
<td width="50%" valign="top"><a href="https://cdn.jsdelivr.net/gh/gepetojj/motion-kit@main/samples/spark-agent.mp4"><img src="samples/spark-agent.webp" alt="Spark CRM: Spark Agent" width="100%"></a><br><b>Spark CRM: Spark Agent.</b> A night switchboard whose cords plug themselves in. 3D. 9:16, 20 s</td>
</tr>
</table>

Leafmark, Farol, Compasso and Serra Alta are fictional brands. The source of the six silent films is in [`evals/films`](skills/motion-kit/evals/films).

## Install

```bash
npx skills add gepetojj/motion-kit
```

Works with Claude Code, Codex, Cursor and the other agents supported by the [skills CLI](https://github.com/vercel-labs/skills). Add `-g` to install it for every project.

In Claude Code you can also add it as a plugin:

```
/plugin marketplace add gepetojj/motion-kit
/plugin install motion-kit@motion-kit
```

Or by hand: copy `skills/motion-kit` into your agent's skills folder (`~/.claude/skills/motion-kit` for Claude Code).

### What it needs

- Node.js 22.6 or newer, and ffmpeg
- Python 3 with numpy, scipy, Pillow and OpenCV, for the study and review tools: `pip install -r skills/motion-kit/scripts/study/requirements.txt`
- an agent that can run commands and look at images. No graphics card is needed; 3D films just take longer to render

## Use

Ask for a film in your own words:

> Make a 15 second launch film for Farol, a monitoring tool for small software teams. It finds the fault before the customer complains.

The agent asks one round of questions, proposes three different concepts as real stills, builds the one you choose, reviews it frame by frame and hands over the files.

| Say | You get |
|-|-|
| a brief | a new film |
| `improve <path>` | an existing Remotion film diagnosed and raised |
| `review <render.mp4>` | a written review with frame numbers |
| `study <video>` | a film you admire measured and added to your library |
| `clone <video>` | a frame-accurate private rebuild, to learn from |
| `library` | what each studied film is good for |

A brief works best with one person, one hour, one place and one event with its real details. Give it your fonts, your colours and your real copy: it does not invent claims, numbers or customers.

## What is inside

```
skills/motion-kit/
  SKILL.md       the method: the rules, the create, improve and review flows
  references/    direction, type, camera, light, 3D stages, interface films, loops, campaigns
    library/     nine launch films, measured: what happens, when, and with which curves
  template/      the Remotion project to start from: kit, three starters, checks, render farm
  scripts/       tools to measure a video and compare two
  evals/         test briefs and the source of twelve films made with the skill
```

**Films are silent.** The skill puts everything into the picture. When you want music, effects or a voice, your agent makes them outside it, with a tool such as [ElevenLabs](https://elevenlabs.io) or a track of yours. [`sound.md`](skills/motion-kit/references/sound.md) tells it how: what to ask for, how to choose a take by measuring, how to place each effect on its frame, and how to join the mix to the finished film.

**Films are drawn, interface under a lens, or a 3D stage**, whichever the idea asks for. 3D is never the default.

**The reference films are not included**, only what was measured on them. If you have the video of one, `scripts/study/refimages.py` rebuilds its frames and contact sheets on your machine so the agent can compare side by side.

The words on screen in most example films are in Portuguese, because they were made for a Brazilian audience; [`evals/briefs.md`](skills/motion-kit/evals/briefs.md) has the English.

## Licence

[Motion Kit License 1.0](LICENSE). In short:

- **use it for anything**, personal or commercial, and change it as you like;
- **the videos you make are yours**, with no credit due. If you want to credit it, "Made with Motion Kit" and a link are very welcome;
- **if the skill itself goes into something you sell** (an app, a service, a plugin, a template pack), credit it there;
- **forks and copies keep the original credits**;
- there is no warranty, and you are responsible for what you make.

This is a custom licence, not one approved by the Open Source Initiative.

**Remotion has its own licence**: free for individuals and companies of up to three people, paid for larger companies. See [remotion.dev/license](https://remotion.dev/license).

Fonts, brands and films by others: [THIRD-PARTY.md](skills/motion-kit/THIRD-PARTY.md). Kahoot!, Wise, Havaianas and the makers of the studied films have no part in this project and do not endorse it.
