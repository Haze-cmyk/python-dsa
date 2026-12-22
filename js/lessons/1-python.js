lesson({ id: "py-values", stage: 0, title: "Values and variables", mins: 15,
  hook: "A variable is a name tag you stick on a value.",
  body: `When you write ~age = 17~, Python creates the value ~17~ and sticks the name ~age~ on it. Later you can move that name to a different value. Nothing else happens, and this simple picture will explain linked lists later on.

You need four types to begin:
- ~int~ is a whole number, like ~42~
- ~float~ has a decimal point, like ~3.5~
- ~str~ is text in quotes, like ~"hello"~
- ~bool~ is either ~True~ or ~False~

Two operators appear constantly in DSA. ~//~ divides and throws away the remainder, so ~17 // 5~ is ~3~. ~%~ gives only the remainder, so ~17 % 5~ is ~2~. Together they let you take a number apart digit by digit.`,
  code: [
    { t: "Names, values and the two division tricks", c: String.raw`apples = 17
friends = 5

each = apples // friends     # whole apples per friend
left = apples % friends      # what remains

print("each gets", each)
print("left over", left)

number = 472
last_digit = number % 10     # 2
rest = number // 10          # 47
print(last_digit, rest)` },
    { t: "Text and conversion", c: String.raw`name = "Asha"
score = 9

print(name + " scored " + str(score))   # join text with +
print(f"{name} scored {score}")         # f-string: easier
print(int("12") + 1)                    # text to number` },
  ],
  traps: ["~=~ stores a value. ~==~ asks whether two values are equal.", "~7 / 2~ is ~3.5~, but ~7 // 2~ is ~3~. Indexes must be whole numbers, so DSA code uses ~//~.", "~\"3\" + 4~ is an error. Convert first with ~int(\"3\")~."],
  quiz: [
    { q: "What is ~23 % 10~?", o: ["2", "3", "2.3"], a: 1, w: "~%~ gives the remainder. 23 is two tens with 3 left over." },
    { q: "How do you check whether ~n~ is even?", o: ["~n / 2 == 0~", "~n % 2 == 0~", "~n // 2 == 0~"], a: 1, w: "An even number leaves remainder 0 when divided by 2." }],
  ex: { p: "Write ~split_minutes(total)~. It gets a number of minutes and returns the hours and the leftover minutes. For example, 135 minutes is 2 hours and 15 minutes.",
    starter: String.raw`def split_minutes(total):
    hours = 0      # fix me
    minutes = 0    # fix me
    return hours, minutes`,
    hint: "There are 60 minutes in an hour. Use ~//~ for the hours and ~%~ for the rest.",
    tests: [["split_minutes(135)", "(2, 15)"], ["split_minutes(60)", "(1, 0)"], ["split_minutes(45)", "(0, 45)"]],
    sol: String.raw`def split_minutes(total):
    hours = total // 60
    minutes = total % 60
    return hours, minutes` },
  lc: [[2235, "Your first submission. Return the sum."], [2469, "Turn two formulas into code and return a list."], [2413, "Use % to check whether n is even."], [2769, "Read slowly. The code is one line."]] });

lesson({ id: "py-decisions", stage: 0, title: "Decisions and loops", mins: 20,
  hook: "Programs do two interesting things: choose, and repeat.",
  body: `~if~ runs code only when a condition is true. ~elif~ and ~else~ handle the other cases. Python uses **indentation** to know what belongs inside, so the four spaces are part of the meaning.

Use ~for~ when you know what you're walking over. ~range(5)~ gives 0, 1, 2, 3, 4. It starts at 0 and stops **before** 5.

Use ~while~ when you want to repeat until something changes. Every ~while~ loop needs a line that moves it closer to stopping.

Press **Step through** under the example. Watch the highlighted line jump back to the top of the loop, and watch the variables change.`,
  code: [
    { t: "Add up the digits of a number", c: String.raw`number = 472
total = 0

while number > 0:
    digit = number % 10
    total = total + digit
    number = number // 10

print("digit sum:", total)` },
    { t: "Loop, choose, stop early", c: String.raw`for n in range(1, 11):
    if n % 2 == 0:
        continue          # skip even numbers
    if n > 7:
        break             # leave the loop completely
    print(n, "is odd")` },
  ],
  traps: ["~range(1, 5)~ gives 1, 2, 3, 4. The end is never included.", "If nothing in a ~while~ loop changes its condition, it runs forever.", "~x > 0 and x < 10~ can be written ~0 < x < 10~ in Python."],
  quiz: [
    { q: "How many times does ~for i in range(2, 6)~ run?", o: ["4", "5", "6"], a: 0, w: "It visits 2, 3, 4 and 5. The count is end minus start." },
    { q: "What does ~break~ do?", o: ["Skips to the next round", "Leaves the loop", "Ends the program"], a: 1, w: "~break~ leaves the loop. ~continue~ skips to the next round." }],
  ex: { p: "Write ~count_even_digits(n)~. It returns how many digits of the positive number ~n~ are even. For 4726 the answer is 3, because 4, 2 and 6 are even.",
    starter: String.raw`def count_even_digits(n):
    count = 0
    while n > 0:
        # look at the last digit here
        n = n // 10
    return count`,
    hint: "The last digit is ~n % 10~. Test it before the line that shortens ~n~.",
    tests: [["count_even_digits(4726)", "3"], ["count_even_digits(135)", "0"], ["count_even_digits(2000)", "4"]],
    sol: String.raw`def count_even_digits(n):
    count = 0
    while n > 0:
        digit = n % 10
        if digit % 2 == 0:
            count += 1
        n = n // 10
    return count` },
  lc: [[412, "Check the 15 case before 3 and 5."], [1342, "A while loop with one if inside."], [1281, "Peel digits with % and //."], [2011, "Loop over the list and look for a + or -."]] });

lesson({ id: "py-lists", stage: 0, title: "Lists and strings", mins: 25,
  hook: "A list is a row of numbered boxes, and the numbering starts at zero.",
  body: `Most DSA problems hand you a list. Get comfortable reaching into it: ~nums[0]~ is the first item, ~nums[-1]~ is the last, and ~len(nums)~ is how many there are. So the last valid index is ~len(nums) - 1~.

A **slice** copies a part: ~nums[1:4]~ takes indexes 1, 2, 3. As with ~range~, the end is left out.

Strings work the same way for reading, ~word[0]~ and ~word[1:3]~, but a string can **never be changed in place**. To build text piece by piece, collect the pieces in a list and finish with ~"".join(pieces)~.

There are three ways to walk a list. Use ~for x in nums~ when you need values, ~for i in range(len(nums))~ when you need positions, and ~for i, x in enumerate(nums)~ when you need both.`,
  code: [
    { t: "Reach in, change, walk", c: String.raw`nums = [4, 8, 15, 16]

print(nums[0], nums[-1], len(nums))
print(nums[1:3])         # indexes 1 and 2

nums[0] = 99             # change one box
nums.append(23)          # add at the end
last = nums.pop()        # remove from the end

for i, x in enumerate(nums):
    print("index", i, "holds", x)` },
    { t: "Build new lists and strings", c: String.raw`nums = [3, 10, 7, 12]

big = [x for x in nums if x > 5]     # list comprehension
doubled = [x * 2 for x in nums]
print(big, doubled)

letters = []
for ch in "hello":
    letters.append(ch.upper())
print("".join(letters))

print("hello"[::-1])                 # reversed copy` },
  ],
  traps: ["~nums[len(nums)]~ is an IndexError. The last index is one less.", "~b = a~ doesn't copy a list. Both names point at the same list. Use ~b = a[:]~ for a copy.", "Don't remove items from a list while looping over it. Build a new list."],
  quiz: [
    { q: "~nums = [5, 6, 7, 8]~. What is ~nums[1:3]~?", o: ["[5, 6, 7]", "[6, 7]", "[6, 7, 8]"], a: 1, w: "Start at index 1, stop before index 3." },
    { q: "After ~a = [1]; b = a; b.append(2)~, what is ~a~?", o: ["[1]", "[1, 2]", "[2]"], a: 1, w: "~a~ and ~b~ are two names for one list." }],
  ex: { p: "Write ~evens_then_odds(nums)~. It returns a new list with all even numbers first, then all odd numbers. Keep the original order inside each group.",
    starter: String.raw`def evens_then_odds(nums):
    evens = []
    odds = []
    # put each number in the right list
    return evens + odds`,
    hint: "Loop over ~nums~. If ~x % 2 == 0~, append to ~evens~, otherwise append to ~odds~.",
    tests: [["evens_then_odds([3, 4, 1, 8])", "[4, 8, 3, 1]"], ["evens_then_odds([2, 4])", "[2, 4]"], ["evens_then_odds([])", "[]"]],
    sol: String.raw`def evens_then_odds(nums):
    evens = []
    odds = []
    for x in nums:
        if x % 2 == 0:
            evens.append(x)
        else:
            odds.append(x)
    return evens + odds` },
  lc: [[1929, "Lists can be joined with +."], [1470, "Append from two positions per round."], [1431, "Find the max once, then compare."], [344, "Swap the ends and walk inwards."], [58, "Try split(), or walk from the end."]] });

lesson({ id: "py-functions", stage: 0, title: "Functions", mins: 20,
  hook: "A function is a small machine: values go in, one answer comes out.",
  body: `Every LeetCode answer is a function. You receive inputs as **parameters** and hand back the result with ~return~.

~return~ and ~print~ are different. ~print~ only shows something on screen. ~return~ gives the value back to whoever called the function. LeetCode checks what you **return**, so a function that only prints fails every test.

~return~ also ends the function at once. That's useful: the moment you know the answer, return it.

Variables made inside a function live only inside that call. Each call gets its own fresh set. Remember this, because recursion depends on it.`,
  code: [
    { t: "Return as soon as you know", c: String.raw`def first_negative(nums):
    for x in nums:
        if x < 0:
            return x        # found it: stop here
    return None             # the loop finished with no luck

print(first_negative([4, 7, -2, 9, -5]))
print(first_negative([1, 2, 3]))` },
    { t: "Useful built-in functions", c: String.raw`nums = [7, 2, 9, 4]

print(min(nums), max(nums), sum(nums))
print(sorted(nums))            # new sorted list
print(abs(-5))                 # distance from zero

# default values and multiple returns
def stats(values, digits=1):
    average = round(sum(values) / len(values), digits)
    return max(values), average

biggest, average = stats(nums)
print(biggest, average)` },
  ],
  traps: ["A function with no ~return~ gives back ~None~.", "Putting ~return~ inside the loop by mistake ends it after one round. Check the indentation.", "Never write ~def f(x, seen=[])~. That one list is shared by all calls. Use ~seen=None~."],
  quiz: [
    { q: "A function prints 5 but has no ~return~. What does ~x = f()~ store?", o: ["5", "None", "It crashes"], a: 1, w: "Printing isn't returning. Without ~return~ you get ~None~." }],
  ex: { p: "Write ~second_largest(nums)~. It returns the second largest **different** value, or ~None~ if there isn't one. For [5, 9, 9, 2] the answer is 5.",
    starter: String.raw`def second_largest(nums):
    best = None
    second = None
    for x in nums:
        pass   # update best and second here
    return second`,
    hint: "If ~x~ beats ~best~, the old ~best~ becomes ~second~. Otherwise, if ~x~ is different from ~best~ and beats ~second~, it becomes ~second~.",
    tests: [["second_largest([5, 9, 9, 2])", "5"], ["second_largest([1, 2, 3])", "2"], ["second_largest([4, 4])", "None"], ["second_largest([-1, -5])", "-5"]],
    sol: String.raw`def second_largest(nums):
    best = None
    second = None
    for x in nums:
        if best is None or x > best:
            second = best
            best = x
        elif x != best and (second is None or x > second):
            second = x
    return second` },
  lc: [[1672, "sum() of each row, max() of those."], [2114, "Words = spaces + 1."], [1108, "replace(), or build with a list."], [1678, "Two replace() calls do it."]] });

lesson({ id: "py-dicts", stage: 0, title: "Dictionaries and sets", mins: 25,
  hook: "A dictionary finds a value by its name, without searching.",
  body: `A list finds things by position. A **dictionary** finds things by **key**: ~ages["Asha"]~. It gets there almost instantly, whether it holds ten keys or ten million. That one fact makes a huge number of problems easy.

A **set** is like a dictionary with only keys. Use it to answer "have I seen this before?" and to remove duplicates.

A **tuple** like ~(2, 5)~ is a list that can't change. Because it never changes, it can be a dictionary key or live in a set. A list can't. You'll use tuples for grid positions such as ~(row, col)~.

Learn the counting pattern below by heart. You'll type it more than any other.`,
  code: [
    { t: "Count things", c: String.raw`word = "banana"
count = {}

for ch in word:
    count[ch] = count.get(ch, 0) + 1   # 0 if ch is new

print(count)

for letter, times in count.items():
    print(letter, "appears", times)` },
    { t: "Sets, tuples and shortcuts", c: String.raw`from collections import Counter, defaultdict

print(Counter("banana"))         # counting in one call

groups = defaultdict(list)       # missing key = empty list
for w in ["ant", "bee", "ape"]:
    groups[w[0]].append(w)
print(dict(groups))

seen = set()
for x in [3, 1, 3, 2]:
    if x in seen:
        print("seen before:", x)
    seen.add(x)

grid = {(0, 0): "start", (2, 3): "exit"}
print(grid[(2, 3)])` },
  ],
  traps: ["~count[key]~ crashes with KeyError when the key is missing. Use ~.get(key, 0)~ or check ~if key in count~.", "~{}~ is an empty dictionary. An empty set is ~set()~.", "~x in some_list~ checks items one by one. ~x in some_set~ is almost instant."],
  quiz: [
    { q: "Which one can be a dictionary key?", o: ["[1, 2]", "(1, 2)", "{1, 2}"], a: 1, w: "Keys must never change, so a tuple works. Lists and sets can change." },
    { q: "You need to check membership a million times. Use a:", o: ["list", "set", "string"], a: 1, w: "Set lookup takes about the same time at any size." }],
  ex: { p: "Write ~most_common(words)~. It returns the word that appears most often. If two are tied, return the one that appears **first** in the list.",
    starter: String.raw`def most_common(words):
    count = {}
    # 1. count every word
    # 2. find the word with the highest count
    return None`,
    hint: "Do two passes. After counting, loop over ~words~ in order and replace the best only when a count is **strictly** larger.",
    tests: [["most_common(['a', 'b', 'a'])", "'a'"], ["most_common(['x', 'y', 'y', 'x'])", "'x'"], ["most_common(['solo'])", "'solo'"]],
    sol: String.raw`def most_common(words):
    count = {}
    for w in words:
        count[w] = count.get(w, 0) + 1
    best = words[0]
    for w in words:
        if count[w] > count[best]:
            best = w
    return best` },
  lc: [[771, "Put the jewels in a set."], [1832, "A set of letters, then its length."], [1512, "Count how many equal numbers came before."], [2006, "Look up x - k and x + k in the counts."]] });

lesson({ id: "py-classes", stage: 0, title: "Classes and references", mins: 25,
  hook: "A class is a blueprint for objects that carry their own data.",
  body: `You don't need much of classes for DSA, just three things.

**One:** ~__init__~ runs when an object is created, and ~self~ means "this particular object". ~self.count = 0~ stores a value on it.

**Two:** functions inside a class are **methods**. You call them with a dot, ~box.add(3)~, and Python passes the object in as ~self~.

**Three:** an object can hold a reference to **another object**. That's all a linked list, a tree or a graph is: objects pointing at objects. In the second example, follow ~a.next.next.name~ slowly from left to right.`,
  code: [
    { t: "An object with its own data", c: String.raw`class Tally:
    def __init__(self):
        self.count = 0

    def add(self, amount):
        self.count += amount

red = Tally()
blue = Tally()
red.add(5)
red.add(2)
blue.add(1)
print(red.count, blue.count)   # separate objects` },
    { t: "Objects that point at objects", c: String.raw`class Person:
    def __init__(self, name):
        self.name = name
        self.next = None

a = Person("Asha")
b = Person("Ben")
c = Person("Chen")
a.next = b
b.next = c

print(a.next.next.name)

person = a
while person is not None:      # walk the chain
    print(person.name)
    person = person.next       # move the name tag along` },
  ],
  traps: ["Every method needs ~self~ as its first parameter.", "~count = 0~ inside a method makes a temporary variable. ~self.count = 0~ stores it on the object.", "~person.next~ crashes when ~person~ is ~None~. Always check first."],
  quiz: [
    { q: "What does ~person = person.next~ do to the object ~person~ used to point at?", o: ["Deletes it", "Changes it", "Nothing. Only the name moves"], a: 2, w: "You moved the name tag. The object itself is unchanged." }],
  ex: { p: "Build a ~Playlist~ class. ~add(song)~ adds a song to the end, ~play()~ removes and returns the first song (or ~None~ when empty), and ~size()~ returns how many are left.",
    starter: String.raw`class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, song):
        pass

    def play(self):
        pass

    def size(self):
        pass

def demo():
    p = Playlist()
    p.add("Sunrise")
    p.add("Echo")
    first = p.play()
    return first, p.size(), p.play(), p.play()`,
    hint: "~self.songs.pop(0)~ removes and returns the first item. Check that the list isn't empty.",
    tests: [["demo()", "('Sunrise', 1, 'Echo', None)"], ["Playlist().size()", "0"]],
    sol: String.raw`class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, song):
        self.songs.append(song)

    def play(self):
        if not self.songs:
            return None
        return self.songs.pop(0)

    def size(self):
        return len(self.songs)

def demo():
    p = Playlist()
    p.add("Sunrise")
    p.add("Echo")
    first = p.play()
    return first, p.size(), p.play(), p.play()` },
  lc: [[1603, "Store three counters on self."], [1656, "Keep a list and a pointer on self."], [2043, "Check the account numbers before moving money."]] });
