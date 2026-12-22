lesson({ id: "leetcode-start", stage: 1, title: "How LeetCode works", mins: 20,
  hook: "Learn the exam room before you sit the exam.",
  body: `Open any problem and you'll see a description on the left and a code editor on the right. Choose **Python3** in the language menu. You'll need a free account to submit.

The editor already contains ~class Solution~ with one method. Write your code inside that method and don't change its name. You can ignore hints like ~List[int]~. They only describe the types.

**Run** tries your code on the sample cases. **Submit** tries it on hidden ones. These are the replies you'll see:
- **Accepted**: it passed everything
- **Wrong Answer**: it shows an input that failed, so trace that input by hand
- **Time Limit Exceeded**: your idea may be right but too slow. The next lesson is about this
- **Runtime Error**: it crashed, often from an index out of range or from ~None~

Use the same five steps every time:
- Say the problem in your own words
- Work a tiny example by hand
- Write down the slow, obvious solution
- Ask what work is being repeated, and remove it
- Test the edge cases: empty, one item, all the same, negatives

**When you're stuck:** try for about 25 minutes, then read a solution. Close it, wait, and write it again from memory. Tick **Revisit** here and solve it again in a few days. Reading a solution isn't cheating, but skipping the rewrite wastes it.`,
  code: [
    { t: "What LeetCode does with your code", c: String.raw`class Solution:
    def largestGap(self, nums):          # they give you this line
        biggest = 0
        for i in range(1, len(nums)):    # you write this part
            gap = abs(nums[i] - nums[i - 1])
            biggest = max(biggest, gap)
        return biggest                   # return, don't print

# Behind the scenes LeetCode does something like this:
print(Solution().largestGap([3, 9, 4, 5]) == 6)
print(Solution().largestGap([7]) == 0)` },
  ],
  traps: ["Printing the answer when you should return it.", "Typing ~input()~. LeetCode passes values in as parameters.", "Skipping the **Constraints** at the bottom. They tell you how fast your solution must be."],
  quiz: [
    { q: "You get Time Limit Exceeded. What does it tell you?", o: ["The answer is wrong", "The approach does too much work", "LeetCode is busy"], a: 1, w: "The code was still running when the time ran out. Look for repeated work." }],
  ex: { p: "Practise the LeetCode format. Fill in ~countPositive~ so it returns how many numbers are greater than zero.",
    starter: String.raw`class Solution:
    def countPositive(self, nums):
        # write your code here
        pass`,
    hint: "Start a counter at 0, loop, add 1 when ~x > 0~, and return the counter after the loop.",
    tests: [["Solution().countPositive([3, -1, 0, 8])", "2"], ["Solution().countPositive([])", "0"], ["Solution().countPositive([-4])", "0"]],
    sol: String.raw`class Solution:
    def countPositive(self, nums):
        count = 0
        for x in nums:
            if x > 0:
                count += 1
        return count` },
  lc: [[1480, "Carry a running total."], [1920, "The formula is in the statement."], [1365, "Write the slow version first."], [2942, "Use enumerate and in."]] });

lesson({ id: "big-o", stage: 1, title: "Big O: measuring speed", mins: 25, viz: "bigo",
  hook: "Don't ask how many seconds. Ask how the work grows.",
  body: `If the input becomes ten times bigger, what happens to your code? Big O answers that with a formula in ~n~, the size of the input.
- **O(1)**: same work at any size. Looking up ~nums[3]~ or a dictionary key
- **O(log n)**: halve the problem each step. A million items take about 20 steps
- **O(n)**: look at each item once. One loop
- **O(n log n)**: good sorting
- **O(n²)**: every item against every other item. Two nested loops
- **O(2ⁿ)**: every possible subset. Only works for tiny inputs

Keep the biggest term and drop constants: 3n + 10 is O(n). Steps that follow each other add up. Loops inside loops multiply.

**Space** is measured the same way: how much extra memory you use, such as a dictionary with ~n~ keys.

**The most useful trick here:** read the constraints to see which speed is needed. As a rough guide, n up to 20 allows O(2ⁿ), n up to 1,000 allows O(n²), and n up to 100,000 needs O(n log n) or better.`,
  code: [
    { t: "Count the steps yourself", c: String.raw`def one_loop(n):
    steps = 0
    for i in range(n):
        steps += 1
    return steps

def nested(n):
    steps = 0
    for i in range(n):
        for j in range(n):
            steps += 1
    return steps

def halving(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps

for n in (10, 100, 1000):
    print(n, one_loop(n), nested(n), halving(n))` },
  ],
  traps: ["~x in my_list~ hides a loop. Put it inside another loop and you have O(n²).", "~nums.pop(0)~ and ~nums.insert(0, x)~ shift every item, so they're O(n).", "Slicing ~nums[1:]~ makes a copy, which is O(n)."],
  quiz: [
    { q: "One loop over n, then a separate second loop over n. Big O?", o: ["O(n)", "O(n²)", "O(log n)"], a: 0, w: "n + n = 2n, and constants are dropped. It would be n² only if one loop were inside the other." },
    { q: "n can be 100,000. Will O(n²) pass?", o: ["Usually yes", "Almost certainly not"], a: 1, w: "That's ten billion steps. Plan for O(n) or O(n log n)." }],
  ex: { p: "~has_pair(nums)~ below is correct but O(n²). It returns True if any value appears twice. Rewrite it with a set so it's O(n). The last test uses 20,000 numbers and stops you after 200,000 list lookups.",
    starter: String.raw`def has_pair(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False`,
    setup: String.raw`class _Watched(list):
    looks = 0
    def __getitem__(self, i):
        _Watched.looks += 1
        if _Watched.looks > 200_000:
            raise TimeoutError("too many lookups, this is still O(n squared)")
        return list.__getitem__(self, i)
def big_list():
    _Watched.looks = 0
    return _Watched(range(20000))
`,
    hint: "Walk once. If ~x~ is already in ~seen~, return True. Otherwise add it.",
    tests: [["has_pair([1, 2, 3, 1])", "True"], ["has_pair([1, 2, 3])", "False"], ["has_pair(big_list())", "False"]],
    sol: String.raw`def has_pair(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False` },
  lc: [[1295, "O(n) with a digit count per number."], [485, "One pass with a streak counter."], [268, "Try a set, then find the O(1) space trick."], [1346, "Go from O(n²) to O(n) with a set."]] });

lesson({ id: "arrays", stage: 1, title: "Arrays", mins: 25, viz: "insert",
  hook: "Fast to read anywhere, slow to insert in the middle.",
  body: `A Python list is an **array**: its slots sit side by side in memory, like houses on a street. To find house number 500 the computer goes straight to the address, so reading ~nums[i]~ is O(1).

The price comes when you insert or delete in the middle. Every item after that spot has to shift over by one, which is O(n). Adding or removing at the **end** shifts nothing, so ~append~ and ~pop~ are O(1).

Many array problems need one pass and a few variables that remember **the best so far**. Before each new item, ask: "What do I need to remember from everything I've already seen?" In the example, the only thing worth remembering is the lowest value.`,
  code: [
    { t: "One pass, remember the best so far", c: String.raw`def biggest_rise(temps):
    """Largest increase from an earlier day to a later day."""
    lowest = temps[0]
    best = 0
    for t in temps:
        best = max(best, t - lowest)   # rise if today is the end
        lowest = min(lowest, t)        # remember the lowest day
    return best

print(biggest_rise([12, 7, 9, 15, 6, 11]))` },
    { t: "Overwrite in place with a write position", c: String.raw`def remove_zeros(nums):
    write = 0                 # next free spot
    for x in nums:
        if x != 0:
            nums[write] = x
            write += 1
    return nums[:write]

print(remove_zeros([4, 0, 5, 0, 0, 6]))` },
  ],
  spot: ["The problem says **in-place** or O(1) extra space: overwrite with a write position.", "The answer depends on earlier items only: one pass with a remembered value."],
  cost: "Read or write by index O(1). Append or pop at the end O(1). Insert, delete or search in the middle O(n).",
  traps: ["~nums = new_list~ inside a function doesn't change the caller's list. For in-place problems write ~nums[:] = new_list~.", "Starting ~best~ at 0 is wrong if all numbers can be negative. Start at ~nums[0]~."],
  quiz: [
    { q: "Which is O(n) on a list of n items?", o: ["~nums[n // 2]~", "~nums.append(5)~", "~nums.insert(0, 5)~"], a: 2, w: "Inserting at the front moves every other item one place." }],
  ex: { p: "Write ~longest_climb(nums)~. It returns the length of the longest stretch of neighbours where each number is larger than the one before. For [2, 4, 9, 3, 5] it is 3.",
    starter: String.raw`def longest_climb(nums):
    if not nums:
        return 0
    best = 1
    current = 1
    # walk from index 1 and compare with the previous number
    return best`,
    hint: "If ~nums[i] > nums[i - 1]~, grow ~current~. Otherwise reset it to 1. Update ~best~ each round.",
    tests: [["longest_climb([2, 4, 9, 3, 5])", "3"], ["longest_climb([5, 4, 3])", "1"], ["longest_climb([1, 2, 2, 3, 4, 5])", "4"], ["longest_climb([])", "0"]],
    sol: String.raw`def longest_climb(nums):
    if not nums:
        return 0
    best = 1
    current = 1
    for i in range(1, len(nums)):
        if nums[i] > nums[i - 1]:
            current += 1
        else:
            current = 1
        best = max(best, current)
    return best` },
  lc: [[121, "The first example above, with prices."], [27, "Use a write position."], [66, "Walk from the end and carry."], [169, "Count first, then look up Boyer-Moore voting."], [88, "Fill from the back."], [189, "Reverse all, then reverse the two parts."]] });

lesson({ id: "hash-maps", stage: 1, title: "Hash maps", mins: 30, viz: "twosum",
  hook: "Trade a little memory for a lot of speed.",
  body: `Python's ~dict~ and ~set~ are **hash maps**. A hash function turns a key into a slot number, so Python jumps straight to the slot. Adding, finding and deleting are all O(1) on average.

This removes the inner loop from a huge family of problems. Say you need two numbers that add up to 9. The slow way checks every pair. The fast way walks once, and at each number asks: "Have I already seen the partner I need?"

In the visualizer, notice that nothing ever searches the list a second time. The dictionary answers right away.

There are three common uses:
- **Seen before?** Use a set
- **How many?** Use a count dictionary or ~Counter~
- **Which ones belong together?** Give each group a shared key and store lists in ~defaultdict(list)~`,
  code: [
    { t: "Find the partner in one pass", c: String.raw`def pair_with_sum(nums, target):
    where = {}                      # value -> its index
    for i, x in enumerate(nums):
        need = target - x
        if need in where:
            return [where[need], i]
        where[x] = i                # store after checking
    return []

print(pair_with_sum([4, 11, 2, 7], 9))` },
    { t: "Group by a shared key", c: String.raw`from collections import defaultdict

words = ["tea", "ate", "tan", "eat", "nat"]
groups = defaultdict(list)

for w in words:
    key = "".join(sorted(w))   # tea, ate, eat all become aet
    groups[key].append(w)

print(list(groups.values()))` },
  ],
  spot: ["You're about to write a second loop just to **find** something.", "The words **duplicate**, **count**, **frequency**, **anagram** or **pair** appear."],
  cost: "Add, find, delete: O(1) on average. Memory: O(n).",
  traps: ["Store the current item **after** checking for its partner, or an item may pair with itself.", "Keys must be unchangeable. Turn a list into a ~tuple~ before using it as a key."],
  quiz: [
    { q: "Target is 10 and you're looking at 3. What do you look up?", o: ["3", "7", "13"], a: 1, w: "The partner is target minus current: 10 - 3 = 7." },
    { q: "Best key for grouping anagrams?", o: ["The first letter", "The word length", "The letters in sorted order"], a: 2, w: "All anagrams of a word have identical sorted letters." }],
  ex: { p: "Write ~first_unique(s)~. It returns the first character that appears exactly once in the string, or ~None~ if there isn't one.",
    starter: String.raw`def first_unique(s):
    count = {}
    # pass 1: count characters
    # pass 2: find the first with count 1
    return None`,
    hint: "In the second pass, loop over the **string** again and return the first character whose count is 1.",
    tests: [["first_unique('swiss')", "'w'"], ["first_unique('aabb')", "None"], ["first_unique('z')", "'z'"]],
    sol: String.raw`def first_unique(s):
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    for ch in s:
        if count[ch] == 1:
            return ch
    return None` },
  lc: [[1, "The most famous problem on the site. You just learned it."], [217, "Seen before? Use a set."], [242, "Compare two letter counts."], [383, "Count what you have, spend what you need."], [49, "The grouping example above."], [128, "Only start counting at numbers with no left neighbour."]] });

lesson({ id: "prefix-sums", stage: 1, title: "Prefix sums", mins: 25, viz: "prefix",
  hook: "Add everything up once, then answer any range question instantly.",
  body: `Imagine a car's odometer. To know how far you drove between Tuesday and Friday, you don't add up each day. You subtract Tuesday's reading from Friday's.

A **prefix sum** array is that odometer. ~prefix[i]~ holds the sum of the first ~i~ numbers. Then the sum from index ~l~ to ~r~ is ~prefix[r + 1] - prefix[l]~: one subtraction, whatever the length.

Starting with an extra ~0~ at the front means ranges that begin at index 0 aren't a special case.

**The powerful version** joins this with a hash map. If the running total now is 15, and it was 10 at some earlier moment, the items in between must add up to 5. So to count stretches that sum to ~k~, count how often you've seen ~total - k~ before.`,
  code: [
    { t: "Build once, answer many", c: String.raw`nums = [3, 1, 4, 1, 5]
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)
print(prefix)

def range_sum(l, r):
    return prefix[r + 1] - prefix[l]

print(range_sum(1, 3))     # 1 + 4 + 1
print(range_sum(0, 4))     # everything` },
    { t: "Count stretches that sum to k", c: String.raw`def count_stretches(nums, k):
    seen = {0: 1}          # total 0 happens before we start
    total = 0
    found = 0
    for x in nums:
        total += x
        found += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return found

print(count_stretches([1, 2, 3, -3, 3], 3))` },
  ],
  spot: ["Many questions about the sum of a range.", "Count or find a **subarray** with a given sum, especially when negatives are allowed."],
  cost: "Building O(n). Each range question O(1). Memory O(n).",
  traps: ["Off by one: with a leading 0, the range ~l..r~ is ~prefix[r + 1] - prefix[l]~.", "Forgetting ~{0: 1}~ misses stretches that start at index 0."],
  quiz: [
    { q: "~prefix = [0, 2, 7, 8]~. What is the sum of indexes 1 to 2?", o: ["6", "8", "7"], a: 0, w: "prefix[3] - prefix[1] = 8 - 2 = 6." }],
  ex: { p: "Write ~best_window(nums, k)~. It returns the largest sum of any ~k~ neighbouring numbers. Use a prefix array.",
    starter: String.raw`def best_window(nums, k):
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    # the window that starts at i has sum prefix[i + k] - prefix[i]
    return 0`,
    hint: "~i~ runs from 0 to ~len(nums) - k~, both included. Take the ~max~ of all window sums.",
    tests: [["best_window([1, 9, 2, 8, 3], 2)", "11"], ["best_window([5], 1)", "5"], ["best_window([-4, -1, -7], 2)", "-5"]],
    sol: String.raw`def best_window(nums, k):
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    return max(prefix[i + k] - prefix[i] for i in range(len(nums) - k + 1))` },
  lc: [[1732, "A running total and its maximum."], [303, "Build in __init__, answer in O(1)."], [724, "Left sum against total minus left."], [238, "Prefix products from both sides."], [560, "The second example above."]] });
