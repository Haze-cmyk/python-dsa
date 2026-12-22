lesson({ id: "dp-one", stage: 6, title: "Dynamic programming", mins: 45, viz: "robber",
  hook: "Never solve the same small problem twice.",
  body: `Dynamic programming (DP) has a scary name and a simple idea: **recursion plus remembering answers**.

You're robbing houses in a row but can't take two neighbours. At each house you have two options. Skip it and keep the best up to the previous house. Or take it and add the best from **two** houses back. So ~best[i] = max(best[i-1], best[i-2] + money[i])~. That formula is the entire solution.

Answer these questions in order, on paper, before you code:
- **State**: what does ~best[i]~ mean, in one plain sentence?
- **Choice**: what options do I have at step i?
- **Formula**: how does ~best[i]~ use smaller answers?
- **Start**: which smallest answers do I already know?

There are two ways to write it. **Top down** is the recursion with ~@lru_cache~. **Bottom up** fills a table from small to large. Start with top down, since it's closer to how you think. Then try bottom up.`,
  code: [
    { t: "Top down: recursion that remembers", c: String.raw`from functools import lru_cache

def rob(money):
    @lru_cache(None)
    def best(i):
        """Most money from houses 0..i"""
        if i < 0:
            return 0
        return max(best(i - 1),               # skip house i
                   best(i - 2) + money[i])    # take house i
    return best(len(money) - 1)

print(rob([2, 7, 9, 3, 1]))` },
    { t: "Bottom up, then with two variables", c: String.raw`def rob_table(money):
    best = [0, 0]                    # two empty houses in front
    for m in money:
        best.append(max(best[-1], best[-2] + m))
    print("table:", best)
    return best[-1]

def rob_small(money):
    two_back, one_back = 0, 0        # all we ever look at
    for m in money:
        two_back, one_back = one_back, max(one_back, two_back + m)
    return one_back

print(rob_table([2, 7, 9, 3, 1]), rob_small([2, 7, 9, 3, 1]))` },
  ],
  spot: ["**How many ways**, **largest**, **smallest**, **is it possible**.", "Each choice affects what you can choose later, so greedy fails.", "The plain recursion asks the same question many times."],
  cost: "Number of states × work per state. Here O(n) time and O(1) memory.",
  traps: ["Coding before you can say what ~best[i]~ means in a sentence.", "Wrong starting values. Check your table by hand for a tiny input.", "~lru_cache~ needs unchangeable arguments: pass indexes, not lists."],
  quiz: [
    { q: "You climb 1 or 2 stairs at a time. Ways to reach stair 5?", o: ["ways(4) + ways(3)", "ways(4) × 2", "5"], a: 0, w: "Your last move came from stair 4 or from stair 3, so add both." }],
  ex: { p: "Write ~cheapest_climb(cost)~. Standing on step i costs ~cost[i]~. From there you climb 1 or 2 steps. You may start on step 0 or 1. Return the lowest total cost to get past the last step.",
    starter: String.raw`def cheapest_climb(cost):
    # best[i] = lowest total paid to be standing on step i
    best = cost[:]
    for i in range(2, len(cost)):
        pass
    return min(best[-1], best[-2])`,
    hint: "You reached step i from i-1 or i-2: ~best[i] = cost[i] + min(best[i-1], best[i-2])~.",
    tests: [["cheapest_climb([10, 15, 20])", "15"], ["cheapest_climb([1, 100, 1, 1, 1, 100, 1, 1, 100, 1])", "6"], ["cheapest_climb([5, 3])", "3"]],
    sol: String.raw`def cheapest_climb(cost):
    best = cost[:]
    for i in range(2, len(cost)):
        best[i] = cost[i] + min(best[i - 1], best[i - 2])
    return min(best[-1], best[-2])` },
  lc: [[70, "The stairs from the quiz."], [746, "The exercise you just did."], [198, "The example above."], [213, "Solve twice: without the first, without the last."], [91, "Take one digit or two."], [139, "best[i]: can the first i letters be split?"], [300, "best[i]: the longest that ends at i."]] });

lesson({ id: "knapsack", stage: 6, title: "Knapsack problems", mins: 40, viz: "coins",
  hook: "Fill a bag of limited size in the best way.",
  body: `You have coins of 1, 3 and 4 and must pay 6 with the fewest coins. Grabbing the biggest first gives 4 + 1 + 1, three coins. But 3 + 3 needs only two. Being greedy fails, so use DP over **amounts**.

Let ~best[a]~ be the fewest coins that make the amount ~a~. The last coin was some ~c~, so before it you had ~a - c~. That gives ~best[a] = 1 + min(best[a - c])~ over all coins.

This family is called **knapsack**: items, a limit, and a goal. Two questions decide the code.

**Can an item be reused?** If yes (coins), go through the amounts from small to large. If each item can be used once, go from **large to small**, so an item can't be counted twice.

**What do you want?** Fewest: use ~min~. Most value: use ~max~. Number of ways: use ~+~. Possible or not: use ~or~. The loops stay the same.`,
  code: [
    { t: "Fewest coins, reuse allowed", c: String.raw`def fewest_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                best[a] = min(best[a], best[a - c] + 1)
    print(best)
    return best[amount] if best[amount] < float("inf") else -1

print(fewest_coins([1, 3, 4], 6))` },
    { t: "Each item once: most value in the bag", c: String.raw`def best_value(items, limit):
    best = [0] * (limit + 1)
    for weight, value in items:
        for space in range(limit, weight - 1, -1):   # large to small
            best[space] = max(best[space],
                              best[space - weight] + value)
    return best[limit]

print(best_value([(1, 15), (3, 20), (4, 30)], 5))` },
  ],
  spot: ["Choose items to hit or stay under a **total**.", "Split numbers into two equal halves.", "The target number is small enough to loop over."],
  cost: "O(items × limit) time. O(limit) memory with one row.",
  traps: ["Looping small to large in the use-once version counts an item several times.", "Counting **combinations**: put the coin loop outside. Counting **orders**: put the amount loop outside."],
  quiz: [
    { q: "Each item can be used once. In which direction do you loop over space?", o: ["Small to large", "Large to small", "It doesn't matter"], a: 1, w: "Going down, ~best[space - weight]~ still belongs to the time before this item." }],
  ex: { p: "Write ~can_make(nums, target)~. All numbers are positive and each can be used **at most once**. Return True if some of them add up to exactly ~target~.",
    starter: String.raw`def can_make(nums, target):
    possible = [True] + [False] * target
    for x in nums:
        pass   # update possible from large to small
    return possible[target]`,
    hint: "~for t in range(target, x - 1, -1)~: if ~possible[t - x]~ is True, then ~possible[t]~ is too.",
    tests: [["can_make([3, 34, 4, 12, 5, 2], 9)", "True"], ["can_make([5], 10)", "False"], ["can_make([2, 4, 6], 7)", "False"], ["can_make([], 0)", "True"]],
    sol: String.raw`def can_make(nums, target):
    possible = [True] + [False] * target
    for x in nums:
        for t in range(target, x - 1, -1):
            if possible[t - x]:
                possible[t] = True
    return possible[target]` },
  lc: [[322, "The first example above."], [279, "The coins are 1, 4, 9, 16..."], [518, "Count combinations: coins outside."], [416, "The exercise with target = half the sum."], [494, "Turn plus and minus into a subset sum."]] });

lesson({ id: "dp-grid", stage: 6, title: "DP on grids and strings", mins: 40, viz: "lcs",
  hook: "Fill a table where every cell needs only its neighbours.",
  body: `When a state needs **two** numbers, the memory becomes a table. For paths in a grid it's the row and the column. For two strings it's a position in each.

**Paths:** you can move only right or down. To reach a cell you came from above or from the left, so ~ways[r][c] = ways[r-1][c] + ways[r][c-1]~.

**Two strings:** find the longest common subsequence, meaning letters that appear in both in the same order, gaps allowed. Let ~best[i][j]~ be the answer for the first ~i~ letters of one and the first ~j~ of the other.
- If the last letters match, use them: ~best[i-1][j-1] + 1~
- If not, drop one letter from either word: ~max(best[i-1][j], best[i][j-1])~

The extra row and column of zeros stand for the empty string, and they remove all border checks. Spell-checkers and ~git diff~ rest on this family of ideas.`,
  code: [
    { t: "Longest common subsequence", c: String.raw`def common(a, b):
    rows, cols = len(a) + 1, len(b) + 1
    best = [[0] * cols for _ in range(rows)]
    for i in range(1, rows):
        for j in range(1, cols):
            if a[i - 1] == b[j - 1]:
                best[i][j] = best[i - 1][j - 1] + 1
            else:
                best[i][j] = max(best[i - 1][j], best[i][j - 1])
    for row in best:
        print(row)
    return best[-1][-1]

print(common("cart", "chat"))` },
    { t: "Count paths around obstacles", c: String.raw`def paths(grid):
    rows, cols = len(grid), len(grid[0])
    ways = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "#":
                continue                     # blocked: 0 ways
            if r == c == 0:
                ways[r][c] = 1
            else:
                up = ways[r - 1][c] if r else 0
                left = ways[r][c - 1] if c else 0
                ways[r][c] = up + left
    return ways[-1][-1]

print(paths(["...", ".#.", "..."]))` },
  ],
  spot: ["Two strings compared or changed into one another.", "Moving through a grid with a best or a count."],
  cost: "O(rows × columns) time. Memory can often shrink to one row.",
  traps: ["~[[0] * cols] * rows~ makes the same row many times. Use ~[[0] * cols for _ in range(rows)]~.", "Letter ~i~ of the word is ~a[i - 1]~ because of the extra zero row."],
  quiz: [
    { q: "The last letters match in LCS. Which cell do you use?", o: ["Above", "Left", "Diagonal, plus 1"], a: 2, w: "Both letters are used up, so go back one step in each word." }],
  ex: { p: "Write ~cheapest_path(grid)~. Start top left, move only right or down, and add up every number you step on. Return the lowest total at the bottom right.",
    starter: String.raw`def cheapest_path(grid):
    rows, cols = len(grid), len(grid[0])
    best = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            pass   # start cell? first row? first column? otherwise min
    return best[-1][-1]`,
    hint: "Use ~float('inf')~ for a missing neighbour, then ~grid[r][c] + min(up, left)~. The start cell is just ~grid[0][0]~.",
    tests: [["cheapest_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]])", "7"], ["cheapest_path([[5]])", "5"], ["cheapest_path([[1, 2, 3]])", "6"]],
    sol: String.raw`def cheapest_path(grid):
    rows, cols = len(grid), len(grid[0])
    best = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == c == 0:
                best[r][c] = grid[r][c]
                continue
            up = best[r - 1][c] if r else float("inf")
            left = best[r][c - 1] if c else float("inf")
            best[r][c] = grid[r][c] + min(up, left)
    return best[-1][-1]` },
  lc: [[62, "Paths without obstacles."], [64, "The exercise you just did."], [1143, "The first example above."], [5, "Grow outwards from each middle."], [72, "Insert, delete, replace: three neighbours."]] });

lesson({ id: "greedy", stage: 6, title: "Greedy", mins: 30, viz: "jump",
  hook: "Take the best option now and never look back, if you can prove it's safe.",
  body: `A **greedy** algorithm makes the locally best choice at each step and never changes its mind. When it works, it's short and fast. When it doesn't, it's confidently wrong, as you saw with the coins.

So the work is in the **argument**. Ask: "If some perfect solution made a different choice here, could I swap in my choice without making it worse?" If yes, greedy is safe.

Take jumping along a row, where each number is your maximum jump. You don't need to choose jumps at all. Keep one number: the **farthest** place you can reach. If you ever stand beyond it, you're stuck.

A practical test before you trust an idea: write the brute force too, and compare both on small random inputs. One counterexample saves you an hour.`,
  code: [
    { t: "Can you reach the end?", c: String.raw`def can_reach(jumps):
    farthest = 0
    for i, j in enumerate(jumps):
        if i > farthest:
            return False              # nobody can get here
        farthest = max(farthest, i + j)
    return True

print(can_reach([2, 3, 1, 1, 4]))
print(can_reach([3, 2, 1, 0, 4]))` },
    { t: "Best stretch of numbers (Kadane)", c: String.raw`def best_stretch(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)   # start fresh, or continue
        best = max(best, current)
    return best

print(best_stretch([-2, 1, -3, 4, -1, 2, 1, -5, 4]))` },
  ],
  spot: ["Sorting makes the best next choice obvious.", "One running value is enough to decide.", "DP works, but n is too large for it."],
  cost: "Usually O(n), or O(n log n) with sorting.",
  traps: ["Trusting greedy because it passes the samples.", "Sorting by the wrong thing. To fit in the most meetings, sort by **end** time, not by start or length."],
  quiz: [
    { q: "Which problem breaks with greedy?", o: ["Fewest coins from 1, 3, 4", "Farthest reachable position", "Most meetings in one room"], a: 0, w: "For 6, greedy uses 4 + 1 + 1, but 3 + 3 is better." }],
  ex: { p: "Write ~max_meetings(times)~. Each meeting is (start, end), and one may start exactly when another ends. Return the most meetings one person can attend.",
    starter: String.raw`def max_meetings(times):
    count = 0
    free_at = float("-inf")
    # sort by the right thing, then take every meeting that fits
    return count`,
    hint: "~sorted(times, key=lambda t: t[1])~. Take a meeting when ~start >= free_at~, then set ~free_at = end~.",
    tests: [["max_meetings([(1, 4), (2, 3), (3, 5), (0, 7)])", "2"], ["max_meetings([])", "0"], ["max_meetings([(1, 2), (2, 3), (3, 4)])", "3"]],
    sol: String.raw`def max_meetings(times):
    count = 0
    free_at = float("-inf")
    for start, end in sorted(times, key=lambda t: t[1]):
        if start >= free_at:
            count += 1
            free_at = end
    return count` },
  lc: [[455, "Sort both, feed the least greedy first."], [860, "Keep the small notes as long as you can."], [53, "The second example above."], [55, "The first example above."], [45, "Count when you must jump again."], [134, "If you run dry, no station before works either."], [763, "Know where each letter appears last."]] });

lesson({ id: "intervals", stage: 6, title: "Intervals", mins: 25, viz: "merge",
  hook: "Sort the calendar and overlaps line up next to each other.",
  body: `An interval has a start and an end: a meeting, a booking, a range of numbers. The questions are always about overlap.

**Sort by start first.** After that, an interval can overlap only with the group you're currently building. If it starts before the group ends, it belongs to the group, so stretch the end if needed. Otherwise the group is finished and a new one begins.

Two intervals overlap when ~a.start < b.end~ and ~b.start < a.end~. It helps to think of the opposite: they do **not** overlap when one ends before the other starts.

Read carefully whether touching counts. Do 1-3 and 3-5 overlap? The answer decides between ~<~ and ~<=~.`,
  code: [
    { t: "Merge overlapping intervals", c: String.raw`def merge(times):
    times = sorted(times)
    out = [list(times[0])]
    for start, end in times[1:]:
        if start <= out[-1][1]:                # overlaps the group
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])           # new group
    return out

print(merge([[8, 10], [1, 3], [2, 6], [15, 18]]))` },
    { t: "How many rooms at once?", c: String.raw`def rooms_needed(times):
    events = []
    for start, end in times:
        events.append((start, 1))      # someone comes in
        events.append((end, -1))       # someone leaves
    events.sort()                      # at a tie, -1 comes first
    now = most = 0
    for _, change in events:
        now += change
        most = max(most, now)
    return most

print(rooms_needed([(0, 30), (5, 10), (15, 20), (10, 16)]))` },
  ],
  spot: ["Pairs of start and end.", "**Overlap**, **merge**, **conflict**, how many at the same time."],
  cost: "O(n log n) for sorting, then one O(n) pass.",
  traps: ["When merging, use ~max~ of both ends. The new interval may sit entirely inside the old one.", "Sort by start to merge. Sort by end to pick the most."],
  quiz: [
    { q: "The group is 1 to 9 and the next interval is 3 to 5. The new group end is:", o: ["5", "9", "14"], a: 1, w: "3 to 5 sits inside, and max(9, 5) = 9." }],
  ex: { p: "Write ~free_slots(busy, day_start, day_end)~. ~busy~ holds (start, end) meetings inside the day, maybe overlapping. Return the free gaps as (start, end) tuples.",
    starter: String.raw`def free_slots(busy, day_start, day_end):
    free = []
    cursor = day_start     # everything before this is handled
    for start, end in sorted(busy):
        pass
    return free`,
    hint: "If ~start > cursor~, there's a gap. Then ~cursor = max(cursor, end)~. Check for one last gap after the loop.",
    tests: [["free_slots([(10, 11), (13, 14)], 9, 17)", "[(9, 10), (11, 13), (14, 17)]"], ["free_slots([(9, 12), (10, 17)], 9, 17)", "[]"], ["free_slots([], 9, 17)", "[(9, 17)]"]],
    sol: String.raw`def free_slots(busy, day_start, day_end):
    free = []
    cursor = day_start
    for start, end in sorted(busy):
        if start > cursor:
            free.append((cursor, start))
        cursor = max(cursor, end)
    if cursor < day_end:
        free.append((cursor, day_end))
    return free` },
  lc: [[228, "A gentle start with ranges."], [56, "The first example above."], [57, "Before, overlapping, after."], [435, "Keep the most, remove the rest."], [452, "Sort by end, shoot at the end."], [986, "Two pointers over two calendars."]] });

lesson({ id: "bits", stage: 6, title: "Bit manipulation", mins: 25, viz: "xor",
  hook: "Every number is a row of light switches.",
  body: `Computers store 13 as ~1101~: one 8, one 4, no 2, one 1. Working directly on these switches gives a few short and surprising solutions.
- ~a & b~ is 1 only where **both** are 1
- ~a | b~ is 1 where **either** is 1
- ~a ^ b~ (XOR) is 1 where they **differ**
- ~a << 1~ doubles, ~a >> 1~ halves and rounds down

**XOR is the star.** A number XOR itself is 0, and a number XOR 0 is itself. Order doesn't matter. So if everything appears twice except one number, XOR them all: the pairs cancel and the single one remains.

Two more tricks to remember. ~n & 1~ tells you whether n is odd. ~n & (n - 1)~ removes the lowest 1, so you can count the ones, or check that a positive number is a power of two.`,
  code: [
    { t: "Look at the bits", c: String.raw`a, b = 13, 11
print(f"{a:04b}  a")
print(f"{b:04b}  b")
print(f"{a & b:04b}  and")
print(f"{a | b:04b}  or")
print(f"{a ^ b:04b}  xor")` },
    { t: "Three classic tricks", c: String.raw`def single(nums):
    left = 0
    for x in nums:
        left ^= x             # pairs cancel out
    return left

def count_ones(n):
    ones = 0
    while n:
        n &= n - 1            # remove the lowest 1
        ones += 1
    return ones

def power_of_two(n):
    return n > 0 and n & (n - 1) == 0

print(single([4, 1, 2, 1, 2]))
print(count_ones(13))
print(power_of_two(64), power_of_two(48))` },
  ],
  spot: ["Everything appears twice except one.", "O(1) memory where a set would be the easy answer.", "A small set of on/off choices, stored as one number."],
  cost: "Each operation O(1). Loops over bits O(number of bits), usually 32.",
  traps: ["Put brackets around bit tests: ~(n & 1) == 0~. Python reads it correctly without them, but C, Java and JavaScript don't.", "Python numbers have no 32-bit limit, so negatives need a mask such as ~& 0xFFFFFFFF~."],
  quiz: [
    { q: "What is ~7 ^ 7~?", o: ["0", "7", "14"], a: 0, w: "No bit differs, so every bit is 0." }],
  ex: { p: "Write ~bits_to_flip(a, b)~. It returns how many bits must change to turn ~a~ into ~b~ (both non-negative).",
    starter: String.raw`def bits_to_flip(a, b):
    # 1. which bits are different?
    # 2. how many of them are there?
    pass`,
    hint: "~a ^ b~ has a 1 at each position that differs. Count the ones in the result with the second trick above.",
    tests: [["bits_to_flip(1, 4)", "2"], ["bits_to_flip(7, 7)", "0"], ["bits_to_flip(0, 255)", "8"]],
    sol: String.raw`def bits_to_flip(a, b):
    diff = a ^ b
    ones = 0
    while diff:
        diff &= diff - 1
        ones += 1
    return ones` },
  lc: [[136, "The first trick above."], [191, "The second trick above."], [461, "The exercise you just did."], [338, "Use the answer for n // 2."], [190, "Shift out of one, into the other."], [371, "XOR adds, AND finds the carries."]] });

lesson({ id: "whats-next", stage: 6, title: "Mixed practice and next steps", mins: 30,
  hook: "Now nobody tells you which tool to use.",
  body: `You know the patterns. The last skill is **choosing** one when no lesson title gives it away. The problems below are mixed on purpose, so try to name the pattern before you write code. The Cheat sheet page helps.

**A weekly rhythm that works:**
- 4 days of new problems, one or two a day, mostly Medium
- 2 days on problems you marked Revisit
- 1 day off

**When solving feels comfortable**, practise like an interview. Set a timer for 35 minutes, talk out loud, and use no autocomplete. Say the slow solution first, then its cost, then how to improve it. A clear explanation counts as much as the code.

**Contests** on LeetCode run every weekend. They're free, and nothing teaches speed better. Expect to solve one problem at first. That's normal.

**Need a longer list?** The Free resources page links to Grind 75 and the NeetCode roadmap. Don't collect lists. Finish one.`,
  code: [
    { t: "Combine two tools: a dictionary and a list", c: String.raw`import random

class Bag:
    """add, remove and pick a random item, all in O(1)"""
    def __init__(self):
        self.items = []
        self.where = {}               # item -> its index

    def add(self, x):
        if x in self.where:
            return False
        self.where[x] = len(self.items)
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.where:
            return False
        i, last = self.where.pop(x), self.items.pop()
        if x != last:                 # fill the hole with the last item
            self.items[i] = last
            self.where[last] = i
        return True

    def pick(self):
        return random.choice(self.items)

b = Bag()
b.add("a"); b.add("b"); b.add("c")
b.remove("a")
print(b.items, b.where)
print(b.pick() in ("b", "c"))` },
  ],
  traps: ["Doing only Easy problems for months. Move to Medium while it still feels slightly too early.", "Counting problems instead of patterns. Fifty understood beat three hundred copied."],
  quiz: [
    { q: "Shortest path, every step costs the same:", o: ["DFS", "BFS", "Dijkstra"], a: 1, w: "Equal costs means BFS." },
    { q: "Longest substring with at most two different letters:", o: ["Sliding window", "Heap", "Binary search"], a: 0, w: "Longest plus substring plus a rule: window." },
    { q: "All ways to place brackets correctly:", o: ["Greedy", "Backtracking", "Two pointers"], a: 1, w: "Generate all: choose, explore, undo." }],
  ex: { p: "No hints in the title this time. Write ~busiest_hour(visits, window)~. ~visits~ is an unsorted list of times in minutes. Return the largest number of visits that fit in any stretch where the last visit is **less than** ~window~ minutes after the first. The list may be long.",
    starter: String.raw`def busiest_hour(visits, window):
    # which pattern is this?
    pass`,
    hint: "Sort first. Then use a sliding window: while ~visits[right] - visits[left] >= window~, move ~left~.",
    tests: [["busiest_hour([5, 70, 10, 62, 64, 200], 60)", "4"], ["busiest_hour([], 60)", "0"], ["busiest_hour([0, 60, 120], 60)", "1"], ["busiest_hour(list(range(50000)), 60)", "60"]],
    sol: String.raw`def busiest_hour(visits, window):
    visits = sorted(visits)
    left = 0
    best = 0
    for right in range(len(visits)):
        while visits[right] - visits[left] >= window:
            left += 1
        best = max(best, right - left + 1)
    return best` },
  lc: [[13, "What if a smaller symbol comes first?"], [73, "Remember rows and columns before you erase."], [54, "Shrink four borders."], [48, "Flip along the diagonal, then mirror."], [36, "Three groups of sets."], [380, "The example above."], [981, "Dictionary plus binary search."], [853, "Sort, then compare arrival times."], [4, "Binary search for the cut. Very hard, and optional."]] });
