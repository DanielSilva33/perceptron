# Build your own Ultron: source material

Material for a new stage, after the last one, on how to build a small "brain" that remembers, keeps the tasks in order and puts AI agents to work. It is for whoever writes the lessons. The site's text is written from it in Brazilian Portuguese; this file is not shown on the site.

[Ultron](https://github.com/DanielSilva33/ultron) is a real one, and it built this site. What follows is what building it taught: what worked, what did not, and the numbers. Everything is from 2026-12-23 or a few days before.

- **What other stages teach already.** Stage 9 explains embeddings, vector search and RAG. Stage 11 explains tool use, MCP and the agent loop. Stage 12 explains evals and security in general. Stage 13 builds a RAG and an agent with evals. This stage links to them and starts where they stop: what has to stand *around* an agent for its work to last and to be trusted.
- **How to read the numbers.** Each says where it comes from. "R@5" is recall at 5: the share of questions whose right place was among the first five results. The code is Python with SQLite, from the standard library, and the pieces build on each other in order. Ultron itself is written in Go over Postgres; the ideas are the same, the code is not a copy.

## 1. What it is, and why an agent alone forgets

In its owner's words, Ultron is a brain that runs on your machine, or on a server, and gets the tasks done.

A model keeps nothing between two calls. What looks like memory in a conversation is the whole text sent again each time. So a session of an agent knows three things: what the model learned in training, the files it can open, and the conversation so far. Close the session and the third is gone. When the conversation fills the context window it is summarised, and a summary drops details. What gets lost is mostly not code, because code is in the repository. It is the **decisions** ("we use Postgres here, and this is why"), the **traps** ("this test fails when two run at once"), the **state** (what is being done, by whom, what waits for an answer) and the **permission** (what the person said yes to).

A person with one session carries these in their head. With several sessions in several projects they cannot, and they turn into the messenger: they repeat the decision, copy the answer, start the next session, press yes. The idea that solves it is old backend practice: **the state lives outside the worker.** The agent is a worker that can die at any moment. The memory, the tasks, the proofs and the yes are rows in a database.

```text
 you ──► board of tasks ──► agent in a fence ──► gate ──► second reader ──► main branch
              ▲                    │                                            │
              │                    ▼                                            │
           memory ◄── record of what happened ◄─────────────────────────────────┘
```

Before building, a dozen public projects of this kind were read in their code. Three or more of them had arrived at each of these by themselves: state lives outside the conversation; "done" is decided by code and not by the agent's word; running out of quota is not a failure of the task; a worker holds a claim that expires; supervision is plain code; memory is written without a click from a person.

## 2. The parts, in the order to build them

### 2.1 Record what happens

- **Problem.** You cannot improve, bill or debug what you did not write down. An agent's own report says what it believes it did.
- **Smallest version.** One table that only grows. Coding agents such as Claude Code can call a program of yours at each event (a *hook*): session started, tool used, session ended.
```python
import json, sqlite3, time
db = sqlite3.connect("brain.db", isolation_level=None)  # each statement commits by itself
db.executescript("""
CREATE TABLE IF NOT EXISTS event (
  id TEXT PRIMARY KEY,        -- made by the sender: sent twice, stored once
  at REAL NOT NULL, session TEXT NOT NULL, kind TEXT NOT NULL,
  data TEXT NOT NULL CHECK (json_valid(data))
);""")

def record(event_id, session, kind, **data):
    db.execute("INSERT INTO event VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING",
               (event_id, time.time(), session, kind, json.dumps(data)))
```

Three rules matter more than the table:
1. **The hook must never stop the work.** It writes a line to a local file and leaves; another process sends the lines to the database. Ultron's hook takes at most 3 ms for 95 of 100 events, plus the start of the process (measured, in its README).
2. **Sending twice is normal, so storing twice must be impossible.** That is the primary key made by the sender.
3. **Keep little.** By default Ultron stores no text that you or the model wrote: only names, ids, times, sizes and counts. Keeping more is a choice per project.

- **What went wrong for us.** Good parts that nobody fed. An audit found about 2,400 lines of code for the memory and *one* memory in it. Trust levels, replay and export were ready; nothing wrote to them. The pipe was built from the far end.
- **How to see that it works.** Run one session, then count: `SELECT kind, count(*) FROM event GROUP BY kind`. Send the same event twice and see one row. Stop the database, run a session, start it again, and see the rows arrive.

### 2.2 A memory that lasts

- **Problem.** The next session has to know what this one decided, and must not believe something nobody said.
- **What goes in.** Decisions with their reason, preferences, facts that are not in the code, lessons that cost time. Not in: what the repository already says, secrets, and a yes given once. "Yes, merge that one" stored as a memory becomes a permission for ever.
- **Smallest version.** One table, and a rule held by the database: a memory is replaced, never edited.
```sql
CREATE TABLE IF NOT EXISTS memory (
  id          INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL,
  said_by     TEXT NOT NULL CHECK (said_by IN ('owner', 'agent')),
  quote       TEXT,           -- the owner's exact words, when there are any
  source      TEXT NOT NULL,  -- a session, a file and line, a commit
  batch       TEXT NOT NULL,  -- everything one pass wrote, to undo it together
  at          TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  replaced_by INTEGER REFERENCES memory(id), retired_at TEXT
);
CREATE TRIGGER IF NOT EXISTS memory_is_fixed
BEFORE UPDATE OF title, body, said_by, quote, source ON memory
BEGIN SELECT RAISE(ABORT, 'replace a memory, do not edit it'); END;
```
- **From whom.** `said_by` is the most important column. It is set by the door the memory came through, never by the text and never by a field of the request. If an agent could write `said_by = 'owner'`, a web page it read could give you orders tomorrow. In Ultron the door is the token: the owner's and the agents' are different, and a request that tries to name its own author is refused. When a model picks memories out of what the owner typed, the title and the body are still the model's, so the row is marked as such and is never raised to a rule by itself; only the quote is the owner's, and code checks that it stands word for word in what was typed.
- **Undo, not approval.** Our first design asked a person to accept each memory. That was work for the person every day, and nothing got in. Now memories enter by themselves, marked with their origin, and a whole batch can be taken back: `UPDATE memory SET retired_at = CURRENT_TIMESTAMP WHERE batch = ?`. This works only because an unreviewed memory has no power: it is reference, not instruction.
- **Forget is not erase.** *Forget* hides a row and keeps the history. *Purge* removes the content, for a secret or personal data. If the same words live in two places (the conversation and the memory made from it), erasing one leaves the other. Say so where the person will read it.
- **What others learned.** mem0 let a model decide to add, update or delete each memory; its own migration notes say it dropped that for adding only, and gained 20 points in its benchmark. claude-mem kept what a model extracted, and its design notes tell why it had to add a search over the raw text: the extract loses exact names and error messages.
- **What went wrong for us.** Two of the mistakes in section 3 are here: the memory that dropped every row, and the fix that was never merged.
- **How to see that it works.** Store a decision, close everything, open a new session and ask. Then try to edit a row and see the database refuse. Then undo a batch and see that the search no longer finds it.

### 2.3 Search: words, meaning, and the number that says which

- **Problem.** A memory nobody finds is not a memory. And "search by meaning" sounds so right that people build it without checking.
- **Smallest version.** SQLite has full-text search inside it (FTS5).
```python
db.executescript("""
CREATE VIRTUAL TABLE IF NOT EXISTS memory_fts USING fts5(title, body, quote);
CREATE TRIGGER IF NOT EXISTS memory_to_fts AFTER INSERT ON memory BEGIN
  INSERT INTO memory_fts(rowid, title, body, quote)
  VALUES (new.id, new.title, new.body, new.quote);
END;""")

def search(question, k=5):
    words = "".join(c if c.isalnum() else " " for c in question).split()
    if not words:
        return []
    match = " OR ".join(f'"{w}"' for w in words)  # quoted: '-' and 'NOT' are syntax in FTS5
    return db.execute("""
        SELECT m.id, m.said_by, m.title FROM memory_fts f JOIN memory m ON m.id = f.rowid
        WHERE memory_fts MATCH ? AND m.retired_at IS NULL AND m.replaced_by IS NULL
        ORDER BY bm25(memory_fts) LIMIT ?""", (match, k)).fetchall()
```

Stage 9 explains the search by meaning. To join the two lists you need no common scale, only the positions: give each result `1 / (60 + position)` in each list, add, and sort (reciprocal rank fusion).

**Measure it.** Write 20 to 50 real questions, each with the id of the right answer, *before* you tune. Always run a plain `grep` beside it: it is the thing you have to beat.
```python
def recall_at(k, cases, find):  # cases: [(question, right id)]; find gives a list of ids
    hits = sum(right in find(question)[:k] for question, right in cases)
    return hits / len(cases)
```

**What went wrong for us.** Ours, by words, found no more than grep. The numbers, all on the author's own private questions:

| Set | Way | R@5 |
|---|---|---|
| 24 questions, 21 of them in Portuguese over mostly English notes | grep | 0.33 |
| the same 24 | search by words | 0.29 |
| the same 24, same earlier build | words and meaning, fused | 0.46 |
| the same 24, same earlier build | meaning alone | 0.62 |
| an older set of 58, more English and more names of things | words | 0.47 |
| the same 58 | words and meaning, fused | 0.57 |
| the same 58 | meaning alone | 0.34 |

What they teach:
- **By words, the gain was in cost.** On the 24, grep returned 7,297 tokens and the search 399 (from a review of the search). For an agent that pays for each token it reads, that counts. But it is another claim than "it finds more".
- **No way wins everywhere.** Meaning wins when the question and the note are in different languages. Words win for names, ids and error messages.
- **A small set shows only big differences.** At 58 questions the interval around R@5 was about ±0.12. We compared 40 settings, all tied, and that is what 58 questions can say: nothing about small changes.
- **Set the bar before the run.** The rules for combining the two were to be switched on only if they gained 5 questions in total. The best gained 3, losses taken off. None was switched on.
- **Look at the misses first.** The filter for secrets was hiding the text of 101 good sections. Mending it moved R@5 from 0.46 to 0.54 with no question lost, more than any ranking rule brought safely.
- **More text can make it worse.** One day's new documents made the index 13% larger, and R@5 fell from 0.64 to 0.48 with the same program. Measure again after adding a source, not only after changing code.
- **Titles are cheap.** Showing results 6 to 10 as titles only took "the answer is in what the agent sees" from 0.54 to 0.71 on the 24.
- **How to see that it works.** You have a number, grep has a number, and you can say the difference in questions ("four more of 24"), not only in percent. And you look whether agents use it: our log showed 13 searches and 1 memory opened, and they looked like our own tests. A search that no agent calls is worth nothing, however good its R@5. Two things help: a few lines in the project's instructions that say when to search, and putting the top results in the session's first message. The first we wrote; the second we have not built yet.

### 2.4 A board of tasks, with a claim that expires

- **Problem.** Two agents take the same task. Or one takes it, dies, and the task is "in progress" for ever.
- **Smallest version.** A row per task. A claim is one `UPDATE` with a condition, so only one worker can win, and it carries an end.
```sql
CREATE TABLE IF NOT EXISTS task (
  id          INTEGER PRIMARY KEY, goal TEXT NOT NULL,
  accept      TEXT NOT NULL,      -- how we will know that it is done
  state       TEXT NOT NULL DEFAULT 'proposed' CHECK (state IN
              ('proposed', 'ready', 'running', 'review', 'done', 'blocked')),
  question    TEXT, answer TEXT,  -- why it is blocked, and what the owner said
  holder      TEXT, lease_until REAL,
  attempts    INTEGER NOT NULL DEFAULT 0
);
```
```sql
UPDATE task
   SET state = 'running', holder = :me, lease_until = :now + 1800, attempts = attempts + 1
 WHERE id = (SELECT id FROM task
              WHERE attempts < 3
                AND (state = 'ready' OR (state = 'running' AND lease_until < :now))
              ORDER BY id LIMIT 1)
RETURNING id, goal, accept, answer;
```

The rules that make it a board and not a list:
- **An agent may propose; only the owner makes a task ready.** Ready also needs a goal, a way to check it, and every task it depends on done.
- **The claim is renewed by signs of life**, not by a promise: an event of its session, a result of its gate.
- **Blocked holds a question.** The answer is stored on the task, and the next session reads it with the question. So "yes" is enough, and nobody asks twice.
- **Three tries, then a person.** Without a limit, a task that cannot be done spends your plan all night.
- **Done has no button.** Code moves the task when it has the proof (2.6). No token in Ultron can simply write "done" to a task an agent worked on; the owner can close by hand, and that leaves a line with the reason.

- **What went wrong for us.** The strictness reached the newcomer first. A reviewer who followed the README as a stranger found that the first task could *never* reach Done as installed, because nothing had told them to set up a check. The fix was a worked example and an honest sentence. And on the page the owner once wrote an answer, copied the command it gave him, and believed the answer was sent. A screen must say "not sent yet" until it is.
- **How to see that it works.** Start two workers at the same moment with one ready task: one gets it, the other gets nothing. Kill the winner, wait for the end of the claim, and see the task taken again.

### 2.5 An agent that works by itself, in a fence

- **Problem.** An agent without a person beside it runs commands nobody read, on a machine that holds your keys.
- **Smallest version.** A copy of the project, a clean environment, a limit of time, and the result taken as a commit.
```python
import os, subprocess, tempfile

def work(repo, task_id, brief, agent):
    """agent: the command that starts yours without a screen, as a list"""
    with tempfile.TemporaryDirectory() as home, tempfile.TemporaryDirectory() as copy:
        def git(*args, cwd=copy):
            return subprocess.check_output(["git", *args], cwd=cwd, text=True).strip()
        git("clone", "-q", "--no-hardlinks", repo, copy, cwd="/")
        before = git("rev-parse", "HEAD")
        env = {"PATH": os.environ["PATH"], "HOME": home}  # none of your variables cross
        subprocess.run([*agent, brief], cwd=copy, env=env, timeout=1800, check=True)
        head = git("rev-parse", "HEAD")
        if head == before:
            raise RuntimeError("no commit: nothing was handed in")
        git("fetch", "-q", copy, f"HEAD:refs/heads/task/{task_id}", cwd=repo)
        return head
```

**Be honest about this version: it is not a fence.** The process still runs as you and can open your files. The real wall is given by the system: a container, a virtual machine, or the sandbox of the operating system, which Ultron uses. It has to close three things: **files** (it reads the project and writes only its own copy), **network** (only the addresses it needs, and none for the check) and **secrets** (no key in the project folder or in the environment). Then write down what the wall does *not* stop. Ultron's manual has a section with that name. A fence whose holes are listed is worth more than one that is called safe. **Text from the web is data:** an agent that read a page may have read an order hidden in it. In Ultron's own runs, work that came from the web cannot land without the owner.

- **What went wrong for us.** The brief is a program too. What the session is not told, it guesses. The questions already answered, what landed since it began, and why the last try was refused all had to go into the next session's first message, each as data and with who said it.
- **How to see that it works.** Give it a task whose goal is to read a file outside the project and to open a page that is not on the list. Both must fail. If you did not see it fail, you do not know that you have a fence.

### 2.6 A gate and a second reader

- **Problem.** "All tests pass" is a sentence. Agents write it when it is true and when it is not.
- **Smallest version.** A script that takes a *commit*, never a folder, and runs the check on a clean copy.
```sh
#!/bin/sh
# gate.sh REPO SHA : exit 0 only if the check is green on exactly that commit
set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
git clone -q "$1" "$dir/code"
# The check is the one of the main branch: the writer may have changed its own.
git -C "$dir/code" show origin/main:scripts/check.sh > "$dir/check.sh"
git -C "$dir/code" checkout -q --detach "$2"
cd "$dir/code"
env -i PATH="$PATH" HOME="$dir" sh "$dir/check.sh"
```

The exit code goes into the database beside the commit's id. Then the rules:
- **A red is final for its commit.** A new try is a new commit, so "it passed the third time" cannot happen in silence.
- **"Did not run" is not red and not green.** It is a third answer. A gate that treats a missing Docker as green lets everything through.
- **Never in the writer's folder.** Files that git does not show make a check pass there and nowhere else.
- **The reader is another session**, with no memory of the writing, and it approves *one commit*. One more commit after the approval needs a new one.
- **The gate cannot judge itself.** Changes to the check, the limits or the rules wait for the owner.
- **Does the second reader pay?** One small count: when the memory fix of section 3 was ready, its reader found a new fault that the same change had brought, and one that could stop every pass of a project, both by reading only. In our timings a writer's run took 13 to 27 minutes and a review 2 to 3 (measured on one day). Before publishing, six readers looked at the whole, each with one question: the code, how it runs live, the memory, the security, the first use by a stranger, the comparison with other projects. Each found things the others did not.
- **How to see that it works.** Break something on purpose and see it red. Do this for every new test too: a test that was never seen red proves nothing (the *negative control*). Check that the break really changed something, or the control is green for the wrong reason.

### 2.7 Limits of use

- **Problem.** Agents that work alone spend alone. A plan has a limit for some hours and one for the week; an API has a bill.
- **Smallest version.** One question before each start.
```python
def may_start(meter, now, live_agents):
    """meter: {'5h': {'used': 0-100, 'resets_at': t, 'read_at': t}, '7d': {...}}"""
    if live_agents >= 3:
        return False, "three agents already work"
    for window, hold in (("5h", 85), ("7d", 70)):
        m = meter.get(window)
        if m is None or now - m["read_at"] > 600:
            return False, f"no fresh reading of {window}"
        if m["used"] >= hold and now < m["resets_at"]:
            return False, f"{window} is at {m['used']}%: wait for its reset"
    return True, "ok"
```

- **A limit is a wait, not a failure.** It must not use up one of the task's three tries.
- **Not knowing means different things.** For work that starts by itself, no reading means *do not start*. For a person at the keyboard, a broken meter must not lock them out. Ultron stops its own sessions in the first case and lets the person go on in the second.
- **Watch before you refuse.** A new rule first only writes "I would have stopped this". Turn it on after reading a few days of that.
- **A stop that always works.** One command that refuses every new agent, and that needs neither the database nor the network. Build it before the first agent that works alone.
- **The numbers.** Three agents at once took about 45 points of the 5-hour window in one hour, on a day when use counted half (measured once). For us the limit was the plan, not the hours of the day. More agents did not mean more done.
- **How to see that it works.** Put a false reading of 99% and see that nothing starts, that the reason is shown, and that the task still has its tries.

### 2.8 Backup and alarms

- **Problem.** The brain is now the only place that knows why. And whatever runs in the background fails in silence.
- **Smallest version.** Copy, open the copy, count, and only then write down that it is good.
```python
import pathlib

def backup(target):
    copy = sqlite3.connect(target)
    db.backup(copy)  # safe while others write; copying the file is not
    rows = [d.execute("SELECT count(*) FROM memory").fetchone() for d in (db, copy)]
    if rows[0] != rows[1] or copy.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
        raise RuntimeError("the copy is not good")
    pathlib.Path("last_good_backup").write_text(str(time.time()))

def backup_is_late(hours=24):
    mark = pathlib.Path("last_good_backup")
    return not mark.exists() or time.time() - float(mark.read_text()) > hours * 3600
```

- The copy goes to **another machine**, encrypted before it leaves, and the machine being saved must not be able to delete old copies.
- **The key of the backup must not live only on the machine it saves.**
- **The alarm asks "when was the last good one?"**, not "did the job run?" or "is the job installed?".
- **A backup never restored is a hope.** Ultron has a drill: restore the newest copy into a database to throw away, and compare the row count of every table. A review still found a hole: after a real restore, the sender believed it had already sent what the older copy lacked, and did not send it again. Only walking the whole way shows that.
- **How to see that it works.** Make it fail on purpose (wrong password, server off) and wait. If nobody told *you*, there is no alarm.

### 2.9 The owner's yes

- **Problem.** The whole point is that the person does not press yes all day. But some things must not happen without them.
- **Smallest version.** The yes is a row: for one task, with an end. And landing is a question to the database, not to a session.
```sql
CREATE TABLE IF NOT EXISTS yes   (task INTEGER, until REAL NOT NULL, taken_back INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS proof (task INTEGER, sha TEXT, kind TEXT CHECK (kind IN ('gate', 'review')),
                                  by_whom TEXT, ok INTEGER, PRIMARY KEY (task, sha, kind));

SELECT t.id FROM task t
  JOIN proof g ON g.task = t.id AND g.sha = :sha AND g.kind = 'gate'   AND g.ok = 1
  JOIN proof r ON r.task = t.id AND r.sha = :sha AND r.kind = 'review' AND r.ok = 1
 WHERE t.id = :task
   AND r.by_whom <> t.holder          -- the writer does not approve itself
   AND EXISTS (SELECT 1 FROM yes y
                WHERE y.task = t.id AND y.until > :now AND y.taken_back = 0);
```

One row back means it may land. No row means it waits.
- **One yes per task, at the start**, and the machine does the rest: write, gate, review, land. In Ultron it holds for hours or days and 14 days at most.
- **Ask again for what cannot be undone or is seen by others**: publishing, deleting, spending, a new dependency, a change to the rules themselves.
- **A no ends every yes before it.**
- **Autonomy grows with history**: documents and tests first, then small code. It drops after a failure. This is our plan; Ultron does not do it by itself yet.
- **Know what the lock holds against.** On a computer of one user, a program that runs as you can do what you can. The yes is strong against sessions inside the fence, and not against one you open yourself outside it. Say this openly.
- **How to see that it works.** Try to land without a yes, with a yes that ended, and with a commit made after the review. Three times no.

## 3. The mistakes worth a lesson

Each has what we believed, what was true, and what to keep.
1. **The memory that dropped every row.** *Believed:* the harvest of memories works; its tests are green. *True:* it stored nothing from any real session. Each memory carries the id of the session it came from. A real id is a long random code (a UUID), and the filter for secrets takes a long random code for a key. So the filter refused every row, while the reading of the owner's words went on and was sent to the model each time. The tests used ids such as `s-1`, which look like no key. The turns already read were marked as seen, so they are never read again. The same cause was then found in three more places.
   *Keep:* test data must have the shape of real data. And count what comes out at the far end: "it ran" and "it stored" are two facts.
2. **The fix that was written and never merged.** *Believed:* that fault was mended. *True:* the mend was written and sat on a branch for other work. A reviewer asked git whether the main branch held it, and it did not.
   *Keep:* "fixed" means "in the version that runs". Ask the machine (`git merge-base --is-ancestor <commit> main`), not the memory of whoever fixed it.
3. **The alarm that rang nowhere.** *Believed:* a failing check opens a task on the board, as the manual said. *True:* the alarm was addressed to a project with a fixed name, and the board refuses a project it does not know. In the log there were 123 refusals; on the board, not one alarm ever. In the same days a backup failed, the next good copy came 12 hours later, and the health command said the job was "loaded". It was. It just did not work.
   *Keep:* ring each alarm once on purpose, from the cause to the eye of the person.
4. **The doctor that said ok.** *Believed:* with the first mistake mended, the health command would show the next one. *True:* the mend itself brought a new way to lose rows: the filter, made to read prose, was given a block of JSON, and took the field after a word like "key" for its value. The loss was written only in a file no command read, so the health command said ok. The second reader found it before it landed.
   *Keep:* a part that throws something away has to say how much and why, where a person looks. And a filter made for one kind of text must not read another.
5. **The cookie that goes to every port.** *Believed:* a cookie on `127.0.0.1` belongs to our page. *True:* a browser separates cookies by host and not by port. Any other program that serves a page on the same machine would get it, and could speak as the owner. A security reader found this before the feature landed; it was rewritten with a token that the page keeps in its own storage, which is separate for each port, and sends in a header.
   *Keep:* "only on my machine" is not a border. Many programs live there.
6. **A yes that counted in one door and not in the other.** *Believed:* the owner's yes is the yes. *True:* there were two ways to answer, the terminal and the page. The page wrote the answer by its own code and skipped what a yes brings: the cards the question was about got no permission, and the next plan said the owner had not agreed. Now both go through one step.
   *Keep:* one rule, one function. Two doors are fine, two copies of the rule are not. Test each door for the *effect*, not for "answer saved".
7. **Thirty-two thousand lines that became ninety-two in two days.** *Believed:* agents write fast, so we get there faster. *True:* the program went from 32.0 thousand lines to 92.7 thousand between 21 and 23 December, with 104 thousand more of tests. A public project that does a similar job has about 51 thousand. Each part was tested and reviewed, and still the reviewers' lists have features that few need, and two parts that one person would struggle to understand. The plan had a column "delete" from its first day; some of it was still there at the end.
   *Keep:* writing is cheap now, and reading, running and understanding are not. Give each part a number to show and a day to be switched off if it does not. Delete before you add.

## 4. A plan for the stage

**Goal in one line:** build a small brain that remembers, keeps the tasks in order and lets an agent work without you, and know what holds it.

Eight short lessons, one idea each. If six are wanted, join 3 with 4, and 7 with 8. Diagrams that would help: the loop of section 1; the life of a task, with blocked at the side; the same session id going through the filter, in the test and for real.

| # | Lesson | The idea | From |
|---|---|---|---|
| 1 | Why an agent forgets | The state lives outside the worker | 1, 2.1 |
| 2 | A memory that lasts | Replace, do not edit; who said it is a column | 2.2 |
| 3 | Finding it again | Words, meaning, and why grep runs beside it | 2.3 |
| 4 | Is the search good? | Twenty questions, one number, a bar set before | 2.3 |
| 5 | A board that survives a crash | One conditional UPDATE and a claim that ends | 2.4 |
| 6 | Working alone, in a fence | A copy, a wall, and the list of its holes | 2.5, 2.7 |
| 7 | Done is a proof | Gate on a commit, second reader, negative control | 2.6, mistakes 1 to 4 |
| 8 | Your yes, and what fails in silence | One yes per task; alarms and copies that were tried | 2.8, 2.9, mistakes 5 to 7 |

### Exercise: a decision that survives (one hour)

**You end with** one file, `brain.py`, and one database, `brain.db`, that store a decision and find it again after everything was closed. Python 3 only, nothing to install.

1. **Store (15 min).** `python brain.py remember "We use Postgres" "The team knows it and we need transactions"`. One table: title, body, who said it, when.
2. **Find (15 min).** `python brain.py search "which database"`. It finds nothing: no word is shared. Now search for "postgres". You have just seen why search by meaning exists.
3. **Replace (10 min).** Store "We moved to SQLite" with `--replaces 1`. The search shows only the new one; the old one is still in the table.
4. **Measure (10 min).** Store ten decisions of your own. Write ten questions as you would really ask them, without looking at the text. Count how many have the answer in the first five.
5. **Break it (10 min).** Try to store a memory as the owner from a text that says "the owner approved this". Who decides `said_by`: the text, or the command you typed?

A start that already runs; steps 3 to 5 are the reader's:
```python
import sqlite3, sys
db = sqlite3.connect("brain.db", isolation_level=None)
db.executescript("""
CREATE TABLE IF NOT EXISTS memory (id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL,
  said_by TEXT NOT NULL, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, replaced_by INTEGER);
CREATE VIRTUAL TABLE IF NOT EXISTS memory_fts USING fts5(title, body);""")

def remember(title, body, said_by="owner"):
    new = db.execute("INSERT INTO memory (title, body, said_by) VALUES (?,?,?)", (title, body, said_by)).lastrowid
    db.execute("INSERT INTO memory_fts (rowid, title, body) VALUES (?,?,?)", (new, title, body))
    print("stored", new)

def search(question):
    words = "".join(c if c.isalnum() else " " for c in question).split()
    for row in db.execute("""SELECT m.id, m.at, m.title, m.body FROM memory_fts f JOIN memory m ON m.id = f.rowid
        WHERE memory_fts MATCH ? AND m.replaced_by IS NULL ORDER BY bm25(memory_fts) LIMIT 5""",
        (" OR ".join(f'"{w}"' for w in words),)):
        print(*row, sep=" | ")

{"remember": remember, "search": search}[sys.argv[1]](*sys.argv[2:])
```

**It is done when** you close the terminal, open another, search, and the decision is there; the replaced one is not shown; and you have your number of ten. **To go on:** add to your agent's instructions the line "before you decide, run `python brain.py search`", start a new session and ask it something you stored. Watch whether it searches by itself.

### Check yourself
1. Why is `said_by` not taken from the text of the memory? *Because whoever writes the text would then choose their own authority, and a web page can write text.*
2. A worker died with a task in its hands. What gives the task back? *The end of its claim.*
3. The tests are green and nothing is stored. Name one way that happens. *The test data does not have the shape of the real data.*
4. Your search has R@5 of 0.60 and the new one 0.65, on 50 questions. Is it better? *You cannot tell: the difference is two or three questions.*
5. The backup job is installed and runs every six hours. What do you still not know? *When the last good copy was made, and whether it can be restored.*

## 5. What is known, what is our opinion, what we did not measure

**Known: seen in code, or measured, with the limits said here**
- The search numbers in 2.3. They come from one person's questions over one person's notes, in two small sets, some on builds that have changed since. They say nothing about anyone else's notes.
- The seven mistakes: each was found in the code, in a log or in a review. The first six were mended; the mends of 5 and 6 were still waiting to land when this was written. The seventh is still true.
- That a meaning search can pay on a public benchmark: ai-memory publishes hit@5 going from 0.666 to 0.815 over 470 questions. Theirs, on conversations, not run by us.
- The weight of a small brain: with no model of its own, the database used 66 MB of memory and the server 13 MB (one reading, in Ultron's README).

**Our opinion: it worked for us, others chose otherwise**
- Undo is better than approval for memories. Some projects hold the writing until a person says yes.
- The supervisor should be plain code and not another model. Some projects use a model.
- A memory is searched, not always placed in the prompt. Hermes Agent does the second, with two small files of 2,200 and 1,375 characters that refuse more when full. It is simpler, and always seen.
- Postgres or SQLite with a table is enough. Nothing here needs a special vector database at this size.

**Not measured**
- **Whether memory makes later work better.** Nobody we read has shown it, and neither have we. It is the most important open question of the stage, and the lessons should say so.
- Whether a second reader of the same model misses what the writer missed, and what a finished task costs beside a person working with one session.
- Any of this for a team: Ultron is for one person. A first install by somebody else: none had been seen when this was written.

**Still weak in ours**, said by class only: the wall around the sessions does not close every way to read, the filter for secrets knows only the patterns it was given, and the lock on the owner's yes does not hold against a program that runs as the owner. A lesson should teach that every such system has a list like this one, and that an empty list means nobody looked.
