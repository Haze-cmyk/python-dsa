lesson({ id: "py-values", stage: 0, title: "Values and variables",
  about: "Numbers, text, true and false, and how to store them in variables.", mins: 15,
  body: `When you write ~age = 17~, Python makes the value ~17~ and gives it the name ~age~. Later you can put that name on a different value, and the old value doesn't change. It's worth remembering, because linked lists work on the same idea.

To begin with you need four types:
- ~int~, a whole number like ~42~
- ~float~, a number with a decimal point like ~3.5~
- ~str~, text in quotes like ~"hello"~
- ~bool~, which is either ~True~ or ~False~

You'll use two operators all the time in DSA. ~//~ divides and drops the remainder, so ~17 // 5~ is ~3~. ~%~ gives you just the remainder, so ~17 % 5~ is ~2~. With the two together you can take a number apart one digit at a time, which is what the end of the first example does.`,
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

lesson({ id: "py-decisions", stage: 0, title: "Decisions and loops",
  about: "Using if, for and while to choose what runs and how often.", mins: 20,
  body: `~if~ runs some code only when a condition is true, and ~elif~ and ~else~ deal with the other cases. Python looks at the indentation to decide which lines belong inside the ~if~, so those four spaces aren't just for looks.

Use ~for~ when you already know what you're going through. ~range(5)~ gives you 0, 1, 2, 3 and 4, because it starts at 0 and stops before it gets to 5.

Use ~while~ when you want to keep going until something changes. Make sure some line inside the loop moves it closer to stopping, or it will run forever.

Press Step through under the first example and watch the highlighted line jump back to the top of the loop while the variables change.`,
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

lesson({ id: "py-lists", stage: 0, title: "Lists and strings",
  about: "Storing many values in order, and reading them by index or slice.", mins: 25,
  body: `Most DSA problems give you a list, so it helps to be quick at getting things out of one. ~nums[0]~ is the first item, ~nums[-1]~ is the last, and ~len(nums)~ is how many there are. Since counting starts at 0, the last index is ~len(nums) - 1~.

A *slice* copies part of a list. ~nums[1:4]~ copies the items at indexes 1, 2 and 3, and leaves out the end just like ~range~ does.

You can read strings the same way, with ~word[0]~ or ~word[1:3]~, but you can't change a string once it exists. If you need to build text bit by bit, collect the pieces in a list and join them at the end with ~"".join(pieces)~.

To go through a list, write ~for x in nums~ if you only need the values and ~for i in range(len(nums))~ if you need the positions. When you need both, use ~for i, x in enumerate(nums)~.`,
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

lesson({ id: "py-functions", stage: 0, title: "Functions",
  about: "Writing code once and calling it with different inputs.", mins: 20,
  body: `Every answer you write on LeetCode is a function. The inputs come in as *parameters*, and you give the result back with ~return~.

Beginners often mix up ~return~ and ~print~. ~print~ shows something on the screen and nothing else, while ~return~ hands the value back to whoever called the function. LeetCode only looks at what you return, so a function that just prints will fail every test.

~return~ also ends the function straight away, even in the middle of a loop. Once you know the answer you can return it and skip the rest of the work.

Variables you make inside a function belong to that one call, and the next call starts with its own new ones. Keep this in mind for later, because recursion wouldn't work without it.`,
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
  ex: { p: "Write ~second_largest(nums)~. It returns the second largest *different* value, or ~None~ if there isn't one. For [5, 9, 9, 2] the answer is 5.",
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

lesson({ id: "py-dicts", stage: 0, title: "Dictionaries and sets",
  about: "Looking values up by key, and counting things.", mins: 25,
  body: `In a list you find things by their position. In a *dictionary* you find them by a key, like ~ages["Asha"]~, and it takes about the same time whether there are ten keys or ten million. Many problems that look hard get a lot easier once you use one.

A *set* is like a dictionary that only has keys. It's good for removing duplicates and for checking whether you've seen something before.

A *tuple* like ~(2, 5)~ is a list that can't be changed. That's why you can use it as a dictionary key or put it in a set, which you can't do with a list. We'll mostly use tuples for grid positions like ~(row, col)~.

The counting loop in the first example comes up in a lot of problems, so practise it until you can write it without looking.`,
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
  ex: { p: "Write ~most_common(words)~. It returns the word that appears most often. If two are tied, return the one that appears *first* in the list.",
    starter: String.raw`def most_common(words):
    count = {}
    # 1. count every word
    # 2. find the word with the highest count
    return None`,
    hint: "Do two passes. After counting, loop over ~words~ in order and replace the best only when a count is *strictly* larger.",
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

lesson({ id: "py-classes", stage: 0, title: "Classes and references",
  about: "Making your own objects, and what happens when two names point to the same one.", mins: 25,
  body: `For DSA you only need a small part of what classes can do.

~__init__~ is the function that runs when you create an object, and ~self~ is the object being created. Writing ~self.count = 0~ stores a value on that object.

A function inside a class is called a *method*. You call it with a dot, as in ~box.add(3)~, and Python passes the object in as ~self~ for you.

An object can also hold a reference to another object. Linked lists, trees and graphs are all made this way, out of objects that point to other objects. In the second example, try following ~a.next.next.name~ from left to right and guess the name before you run it.`,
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
