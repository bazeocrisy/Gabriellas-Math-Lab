/* The nine worksheets (original wording, numbers, tables and graphics) and
   the built-in teacher's explanation for every question and blank cell.
   Nothing here needs the internet or an AI service. */
(function () {
  'use strict';
  var G = window.GFX, fmt = window.MV.fmt;

  /* ---------- small builders ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  // An answer blank with its own "?" button.
  function F(id, label, w) {
    return '<span class="ans ans-' + (w || 'md') + '"><input type="text" class="field" id="f-' + id + '" data-id="' + id + '" aria-label="' + esc(label) +
      '" autocomplete="off" spellcheck="false"><button type="button" class="q" data-help="' + id + '" aria-label="Ask the teacher about: ' + esc(label) + '" title="Ask the teacher">?</button></span>';
  }
  // A bigger writing box with its own "?" button.
  function TA(id, label, rows, ph) {
    return '<span class="ans ans-area"><textarea class="field" id="f-' + id + '" data-id="' + id + '" rows="' + (rows || 4) + '" aria-label="' + esc(label) +
      '" placeholder="' + esc(ph || 'Write here…') + '" spellcheck="true"></textarea><button type="button" class="q" data-help="' + id + '" aria-label="Ask the teacher about: ' + esc(label) + '" title="Ask the teacher">?</button></span>';
  }
  function Q(label, id, w, cls) { return '<div class="qline ' + (cls || '') + '"><span class="qlabel">' + label + '</span>' + F(id, label.replace(/<[^>]+>/g, ''), w || 'md') + '</div>'; }
  function D(a, b) { return { type: 'div', a: a, b: b }; }
  function M(a, b) { return { type: 'mul', a: a, b: b }; }
  function A(nums) { return { type: 'add', nums: nums }; }
  function S(a, b) { return { type: 'sub', a: a, b: b }; }
  function eq(s) { return '<span class="eq">' + s + '</span>'; }

  var DIV_OP = 'Division ( ÷ )', MUL_OP = 'Multiplication ( × )';
  var DIV_WHY_GROUPS = 'You know the <b>total</b> and the size of each <b>equal group</b>, and you want to know <b>how many groups</b>. Splitting a total into equal groups is <b>division</b>.';
  var DIV_WHY_SHARE = 'You know the <b>total</b> and <b>how many equal parts</b> it is shared into, and you want the size of <b>one part</b>. Sharing a total equally is <b>division</b>.';

  // A standard division explanation built from the problem's own numbers.
  function divT(o) {
    var q = Math.floor(o.a / o.b), r = o.a % o.b;
    var chk = o.check || ('Multiply your answer by ' + fmt(o.b) + '. If you get back ' + fmt(o.a) + ', you are right: ' +
      eq(fmt(q) + ' × ' + fmt(o.b) + ' = ' + fmt(q * o.b) + (r ? ', then ' + fmt(q * o.b) + ' + ' + r + ' left over = ' + fmt(o.a) : '')) + (r ? '' : ' ✔'));
    return {
      title: o.title, ask: o.ask, op: o.op || DIV_OP, why: o.why || DIV_WHY_GROUPS,
      setup: o.setup || ('Write the number sentence: ' + eq(fmt(o.a) + ' ÷ ' + fmt(o.b) + ' = ?') +
        ' On paper, ' + fmt(o.a) + ' goes inside the division “house” and ' + fmt(o.b) + ' goes outside, on the left.'),
      visuals: o.visuals || [D(o.a, o.b)], after: o.after, answer: o.answer,
      check: chk, checkVisuals: o.checkVisuals || (String(o.b).length <= 2 && q >= 10 ? [M(q, o.b)] : []), flag: o.flag
    };
  }
  function creative(o) {
    return {
      title: o.title, ask: o.ask, op: 'No math operation needed', creative: true,
      why: o.why || 'This one is <b>your choice</b>. There is no single right answer, so there is nothing to calculate. Just make it yours!',
      setup: o.setup, answer: o.answer || 'Any answer that fits the question is correct. Write it in your own words.', check: o.check || 'Read your answer out loud. Does it answer the question? Is it spelled the way you want?'
    };
  }

  var W = [];

  /* =====================================================================
     WORKSHEET 1 — CONGRATULATIONS / YOUR THEATRE
     ===================================================================== */
  W.push({
    n: 1, title: 'CONGRATULATIONS', short: 'Congratulations', box: 'Your Theatre', skill: 'Division: posters and movies',
    html: function () {
      return '<h1 class="ws-title">CONGRATULATIONS</h1>' +
        '<p class="ws-intro">You are now in charge of operating a new movie theatre. You even get to make a few of the decisions as you build the theatre, and then you are in charge of keeping track of data as your movie theatre opens and begins showing movies. You will put your math skills to the test as you work to gather information. Have fun!</p>' +
        '<section class="box">' +
        '<div class="box-head">' + G.ticket(-10) + '<h2>YOUR THEATRE</h2>' + G.ticket(10) + '</div>' +
        '<p class="center">Before you begin, you get to choose the décor and theme for your theatre to make it your own.</p>' +
        Q('THEATRE NAME:', 'name', 'fill') + Q('THEATRE LOCATION:', 'location', 'fill') + Q('THEATRE THEME:', 'theme', 'fill') +
        '<p class="center">You have $504 to spend on movie posters to deck your halls.<br>Each movie poster costs $9.</p>' +
        Q('HOW MUCH CAN YOU PURCHASE?', 'posters', 'lg') +
        '<div class="qlabel block">LIST THREE OF THE MOVIE POSTERS YOU WOULD PURCHASE</div>' +
        '<ol class="circles"><li><span class="circ">1</span>' + F('poster1', 'Movie poster 1', 'fill') + '</li><li><span class="circ">2</span>' + F('poster2', 'Movie poster 2', 'fill') + '</li><li><span class="circ">3</span>' + F('poster3', 'Movie poster 3', 'fill') + '</li></ol>' +
        '<p class="center">For your grand opening, you can choose any 3 movies to show on opening night. You will spend $1,650 on these movies.</p>' +
        '<div class="with-art"><div class="grow">' + Q('HOW MUCH IS EACH MOVIE?', 'eachMovie', 'lg') +
        '<div class="qlabel block">LIST THREE MOVIES YOU WOULD PURCHASE</div></div>' + G.camera() + '</div>' +
        '<ol class="circles"><li><span class="circ">1</span>' + F('movie1', 'Movie 1', 'fill') + '</li><li><span class="circ">2</span>' + F('movie2', 'Movie 2', 'fill') + '</li><li><span class="circ">3</span>' + F('movie3', 'Movie 3', 'fill') + '</li></ol>' +
        '</section>';
    },
    tutors: (function () {
      var t = {};
      t.name = creative({ title: 'Theatre name', ask: 'Make up a <b>name</b> for your movie theatre. It is your theatre, so you choose!',
        setup: 'Ideas to get you started: use your name (“Gabriella’s Grand Cinema”), a fun word (“Starlight Theatre”, “The Purple Popcorn Palace”), or your town’s name.' });
      t.location = creative({ title: 'Theatre location', ask: 'Where is your theatre? Write a <b>place</b>: a town, a city, a street, or even an imaginary place.',
        setup: 'Ideas: your own town, a big city you would like to visit, “Main Street”, “at the beach”, or “on the Moon”!' });
      t.theme = creative({ title: 'Theatre theme', ask: 'A <b>theme</b> is the style or idea that decorates your whole theatre: colors, pictures, and feel.',
        setup: 'Ideas: “Hollywood stars”, “outer space”, “under the sea”, “purple and gold royal palace”, “old-time movie house”.' });
      t.posters = divT({ a: 504, b: 9, title: 'How many posters can you buy?',
        ask: 'You have <b>$504</b> to spend. Each movie poster costs <b>$9</b>. The question “How much can you purchase?” is asking: <b>how many posters</b> can you buy with $504?',
        why: 'Every poster uses up an equal <b>$9</b> piece of your <b>$504</b>. You know the total and the size of each equal piece, and you want <b>how many pieces</b> fit. That is <b>division</b>.',
        answer: '<b>56 posters.</b> $504 ÷ $9 = 56 with nothing left over, so 56 posters use up all $504 exactly.',
        flag: 'The worksheet asks “How <i>much</i> can you purchase?” but it means “How <b>many posters</b> can you purchase?” The answer is a number of posters (56), not a dollar amount.' });
      ['poster1', 'poster2', 'poster3'].forEach(function (id, i) {
        t[id] = creative({ title: 'Movie poster ' + (i + 1), ask: 'Write the name of a movie whose <b>poster</b> you would hang in your theatre. You need three different ones, one on each line.',
          setup: 'You can afford 56 posters, so pick your three favorites! Think of movies you love or movies that fit your theatre theme.' });
      });
      t.eachMovie = divT({ a: 1650, b: 3, title: 'How much is each movie?',
        ask: 'You spend <b>$1,650</b> in total on <b>3</b> movies for opening night. How much does <b>one</b> movie cost?',
        why: DIV_WHY_SHARE, answer: '<b>$550 for each movie.</b>',
        flag: 'The worksheet does not actually say that the 3 movies cost the same amount. “How much is each movie?” only has one answer if they do, so we share $1,650 equally among the 3 movies.' });
      ['movie1', 'movie2', 'movie3'].forEach(function (id, i) {
        t[id] = creative({ title: 'Opening-night movie ' + (i + 1), ask: 'Pick a movie to show on <b>opening night</b>. You need three different movies, one on each line.',
          setup: 'Each movie costs $550 (your answer above). Choose movies your audience would love!' });
      });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 2 — DESIGNING A THEATRE / THE THEATRE
     ===================================================================== */
  var RESTROOM_FLAG = 'The worksheet’s numbers clash a little here. The question before asks how many restrooms you <b>must</b> build: 54 ÷ 6 = <b>9</b>. But 9 restrooms can’t be split equally between men and women. To follow both rules you need <b>10</b> restrooms (5 + 5). We teach 9 for the first question and 5 and 5 here. Ask your teacher if they expect something different.';
  W.push({
    n: 2, title: 'DESIGNING A THEATRE', short: 'Designing a Theatre', box: 'The Theatre', skill: 'Multiplication and division: seats, rows, doors, restrooms',
    html: function () {
      return '<h1 class="ws-title">DESIGNING A THEATRE</h1>' +
        '<p class="ws-intro">As you begin considering your new theatre, you will need to begin by designing your theatre! Complete the math below to iron out all of the logistical details of your new theatre.</p>' +
        '<section class="box">' +
        '<div class="box-head">' + G.reel() + '<h2>THE THEATRE</h2>' + G.ticket(8) + '</div>' +
        '<p class="center">*You have 9 theatres that each seat 160 people. What is the maximum number of people you can have in your theatre?*</p>' +
        Q('MAXIMUM NUMBER OF PEOPLE IN YOUR THEATRE:', 'maxPeople', 'lg') +
        '<p class="center">*Each of the rows in your theatre has 8 seats.*</p>' +
        '<div class="with-art"><div class="grow">' + Q('HOW MANY ROWS WILL EACH THEATRE NEED TO HAVE?', 'rows', 'md') + '</div>' + G.camera() + '</div>' +
        '<p class="center">IN TOTAL, you install 72 doors into the theatres.</p>' +
        Q('HOW MANY DOORS WILL EACH OF YOUR THEATRES HAVE?', 'doors', 'md') +
        '<p class="center">City code says you need to have a total of at least 54 toilet stalls, but each restroom can only have 6 stalls.</p>' +
        Q('HOW MANY RESTROOMS (WITH 6 STALLS EACH) MUST YOU BUILD?', 'restrooms', 'md') +
        '<p class="center">You need to have the same number of restrooms (each with the same number of restroom stalls) for men and women. How many of each must you have in order to meet the city code?</p>' +
        '<div class="qpair">' + Q('MEN\'S RESTROOMS:', 'mens', 'sm') + Q('WOMEN\'S RESTROOMS:', 'womens', 'sm') + '</div>' +
        '<div class="with-art art-left">' + G.ticket(-6) + '<p class="center grow">You install a total of 30 sinks.</p></div>' +
        Q('NUMBER OF SINKS IN EACH RESTROOM:', 'sinks', 'lg') +
        '</section>';
    },
    tutors: (function () {
      var t = {};
      t.maxPeople = { title: 'Maximum number of people',
        ask: 'There are <b>9</b> theatres, and <b>each</b> one seats <b>160</b> people. How many people can fit in <b>all 9 theatres together</b>?',
        op: MUL_OP, why: 'You have <b>9 equal groups</b> of <b>160</b>. When you know the number of equal groups and the size of each group, and you want the <b>total</b>, you <b>multiply</b>. (Adding 160 nine times works too, but multiplying is faster.)',
        setup: 'Write the number sentence: ' + eq('160 × 9 = ?') + ' Put the bigger number on top and the 9 underneath, lined up on the right.',
        visuals: [M(160, 9)], answer: '<b>1,440 people.</b>',
        after: 'Fun fact: 1,440 is also the number of seats you buy on the next worksheet!',
        check: 'Divide the total by 9 theatres. You should get back 160 seats per theatre: ' + eq('1,440 ÷ 9 = 160') + ' ✔', checkVisuals: [D(1440, 9)] };
      t.rows = divT({ a: 160, b: 8, title: 'Rows in each theatre',
        ask: '<b>Each</b> theatre seats <b>160</b> people, and every row has <b>8</b> seats. How many rows does <b>one</b> theatre need?',
        after: 'Careful: use <b>160</b> (one theatre), not 1,440 (all 9 theatres). The question asks about <b>each</b> theatre.',
        answer: '<b>20 rows</b> in each theatre.' });
      t.doors = divT({ a: 72, b: 9, title: 'Doors in each theatre', why: DIV_WHY_SHARE,
        ask: 'You put <b>72</b> doors in altogether, shared equally among your <b>9</b> theatres. How many doors does <b>each</b> theatre get?',
        answer: '<b>8 doors</b> in each theatre.', checkVisuals: [M(9, 8)] });
      t.restrooms = divT({ a: 54, b: 6, title: 'How many restrooms?',
        ask: 'You need <b>at least 54</b> toilet stalls in total, and each restroom can only have <b>6</b> stalls. How many restrooms do you need to build?',
        answer: '<b>9 restrooms.</b> 9 × 6 = 54 stalls, exactly enough.', checkVisuals: [M(9, 6)],
        after: 'Keep this answer in mind. The next question adds a new rule!', flag: RESTROOM_FLAG });
      var mw = function (who, whom) {
        return { title: who + ' restrooms',
          ask: 'Men and women must have the <b>same number</b> of restrooms, and all together you still need <b>at least 54</b> stalls (6 in each restroom). How many restrooms do the ' + whom + ' need?',
          op: 'Division ( ÷ ), then check with multiplication',
          why: 'Splitting restrooms into <b>2 equal groups</b> (men and women) is <b>division by 2</b>. Then you multiply to make sure there are enough stalls.',
          setup: 'From the question before, you need at least <b>9</b> restrooms. Try splitting 9 into 2 equal groups: ' + eq('9 ÷ 2 = ?'),
          visuals: [D(9, 2)],
          after: '9 ÷ 2 = 4 R 1, so 9 can’t be split evenly. Test both choices:<ul>' +
            '<li><b>4 each:</b> 4 + 4 = 8 restrooms → 8 × 6 = 48 stalls. 48 is less than 54 ✘ Not enough!</li>' +
            '<li><b>5 each:</b> 5 + 5 = 10 restrooms → 10 × 6 = 60 stalls. 60 is at least 54 ✔</li></ul>',
          answer: '<b>5 men’s restrooms and 5 women’s restrooms</b> (10 restrooms in all, with 60 stalls).',
          check: 'Same number for men and women? 5 and 5 ✔. Enough stalls? ' + eq('10 × 6 = 60') + ' and 60 ≥ 54 ✔', checkVisuals: [M(10, 6)],
          flag: RESTROOM_FLAG };
      };
      t.mens = mw('Men’s', 'men'); t.womens = mw('Women’s', 'women');
      t.sinks = divT({ a: 30, b: 10, title: 'Sinks in each restroom', why: DIV_WHY_SHARE,
        ask: '<b>30</b> sinks are shared equally among all the restrooms. How many sinks go in <b>each</b> restroom?',
        setup: 'First, how many restrooms are there? From the last question: 5 men’s + 5 women’s = <b>10</b> restrooms. So the number sentence is ' + eq('30 ÷ 10 = ?'),
        answer: '<b>3 sinks</b> in each restroom.', checkVisuals: [M(10, 3)],
        flag: 'This answer depends on the number of restrooms. With 10 restrooms (5 + 5), the sinks share evenly: 3 each. With 9 restrooms, 30 ÷ 9 = 3 R 3, which does not share evenly. That is another clue that the worksheet expects 10 restrooms.' });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 3 — DESIGNING A THEATRE 2 (cost table)
     ===================================================================== */
  var ITEMS3 = [
    ['LIGHTS', 'light', 9, null, 1125], ['FILM PROJECTORS', 'film projector', 9, null, 63000], ['SEATS', 'seat', 1440, 98, null],
    ['POPCORN MAKER', 'popcorn maker', 4, null, 5380], ['SODA MACHINE', 'soda machine', 2, null, 6464],
    ['NACHO CHEESE<br>DISPENSER', 'nacho cheese dispenser', 3, null, 375], ['CASH REGISTERS', 'cash register', 6, null, 3336],
    ['TICKET DISPENSER', 'ticket dispenser', 3, null, 1377], ['RED ROPES', 'red rope', 9, null, 1107],
    ['PAPER FOR TICKETS', 'batch of paper for tickets', 5, null, 395], ['MOVIE SCREENS', 'movie screen', 9, null, 88704]];
  function key3(name) { return name.replace(/<br>/g, ' ').toLowerCase().replace(/[^a-z]+/g, '-'); }
  W.push({
    n: 3, title: 'DESIGNING A THEATRE 2', short: 'Designing a Theatre 2', box: 'Cost table', skill: 'Division and multiplication: prices and totals',
    html: function () {
      var rows = ITEMS3.map(function (r) {
        var k = key3(r[0]), plain = r[0].replace('<br>', ' ');
        return '<tr><th scope="row">' + r[0] + '</th><td>' + fmt(r[2]) + '</td>' +
          '<td class="' + (r[3] ? '' : 'blank') + '">' + (r[3] ? '$' + r[3] : F('price-' + k, 'Price each: ' + plain, 'cell')) + '</td>' +
          '<td class="' + (r[4] ? '' : 'blank') + '">' + (r[4] ? '$' + fmt(r[4]) : F('total-' + k, 'Total cost: ' + plain, 'cell')) + '</td></tr>';
      }).join('');
      return '<h1 class="ws-title">DESIGNING A THEATRE 2</h1>' +
        '<div class="with-art"><p class="ws-intro grow">Complete the tables below to represent the cost of some of the items you need to purchase for the theatre.</p>' + G.ropes() + '</div>' +
        '<table class="ws-table"><thead><tr><th scope="col">ITEM PURCHASED</th><th scope="col">NUMBER OF ITEM PURCHASED</th><th scope="col">PRICE EACH</th><th scope="col">TOTAL COST OF ITEMS PURCHASED</th></tr></thead><tbody>' + rows + '</tbody></table>';
    },
    tutors: (function () {
      var t = {};
      ITEMS3.forEach(function (r) {
        var k = key3(r[0]), plain = r[0].replace('<br>', ' ').toLowerCase();
        if (r[4]) {
          var q = r[4] / r[2];
          t['price-' + k] = divT({ a: r[4], b: r[2], title: 'Price of each: ' + plain, why: DIV_WHY_SHARE,
            ask: 'The <b>' + r[0].replace('<br>', ' ') + '</b> row says you bought <b>' + r[2] + '</b> of them for <b>$' + fmt(r[4]) + '</b> altogether. “Price each” means the cost of just <b>one</b> ' + r[1] + '.',
            setup: 'Rule for this table: <b>total cost ÷ number purchased = price each</b>. Number sentence: ' + eq('$' + fmt(r[4]) + ' ÷ ' + r[2] + ' = ?'),
            answer: '<b>$' + fmt(q) + '</b> for each ' + r[1] + '.' });
        }
      });
      t['total-seats'] = { title: 'Total cost of the seats',
        ask: 'You buy <b>1,440</b> seats (the same 1,440 people from Designing a Theatre!), and each seat costs <b>$98</b>. What is the <b>total cost</b> of all the seats?',
        op: MUL_OP, why: 'You have <b>1,440 equal groups</b> of <b>$98</b>. Equal groups + want the total → <b>multiply</b>. Rule for this column: <b>number purchased × price each = total cost</b>.',
        setup: 'Number sentence: ' + eq('1,440 × 98 = ?') + ' Because 98 has two digits, you make two rows (partial products) and then add them.',
        visuals: [M(1440, 98)],
        answer: '<b>$141,120</b> for all the seats.',
        check: 'Smart shortcut check: 98 is 2 less than 100. ' + eq('1,440 × 100 = 144,000') + ' and ' + eq('1,440 × 2 = 2,880') + '. Then ' + eq('144,000 − 2,880 = 141,120') + ' ✔ Same answer!',
        checkVisuals: [S(144000, 2880)] };
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 4 — WATCHING WORKERS
     ===================================================================== */
  var WORKER_FLAG = 'This part of the original worksheet is unclear. “The total number of workers at your theatre” could mean the <b>36</b> who work that night (what we use: it is the only choice that leaves a <b>remainder</b> for the cleanup crew, which the worksheet expects) or all <b>72</b> employees (72 ÷ 4 = 18 in theatres, 2 per theatre, and then no remainder at all). Also, “at each theatre” could be read as the total in theatres (9) instead of the number in each one (1). Ask your teacher which they want.';
  W.push({
    n: 4, title: 'WATCHING WORKERS', short: 'Watching Workers', box: 'The Workers', skill: 'Multiplication, division and remainders: employees',
    html: function () {
      return '<h1 class="ws-title">WATCHING WORKERS</h1>' +
        '<p class="ws-intro">You must hire and pay your workers in order to run a successful movie theatre. You will need to use answers from previous pages to complete some of the math below.</p>' +
        '<section class="box">' +
        '<div class="box-head"><h2>THE WORKERS</h2>' + G.filmstrip() + '</div>' +
        '<p class="center">You have a total of 72 employees at your movie theatre. You split them into 8 groups and four groups work each night.</p>' +
        '<div class="with-art art-left">' + G.chair() + '<div class="grow">' +
        Q('NUMBER OF EMPLOYEES IN EACH GROUP:', 'groupSize', 'md') + Q('NUMBER OF EMPLOYEES WORKING EACH NIGHT:', 'nightly', 'md') + '</div></div>' +
        '<p class="center">Each employee gets paid $9 per hour. If each employee makes $342 per week, how many hours is that employee working per week?</p>' +
        Q('HOURS WORKED PER WEEK:', 'hours', 'md', 'centered') +
        Q('HOW MANY HOURS ARE ALL OF YOUR EMPLOYEES WORKING IN TOTAL?<br><small>(ASSUMING THEY ALL WORK THE SAME NUMBER OF HOURS EACH WEEK)</small>', 'totalHours', 'md') +
        '<div class="with-art"><p class="center grow">Each night, one fourth of the total number of workers at your theatre are assigned to work IN a theatre.</p>' + G.clapper() + '</div>' +
        Q('HOW MANY WORKERS WILL BE AT EACH THEATRE?', 'eachTheatre', 'md') + Q('HOW MANY EMPLOYEES ARE NOT WORKING IN A THEATRE?', 'notInTheatre', 'md') +
        '<p class="center">The rest of the employees who are NOT working in a theatre are divided equally between concessions and ticket sales. The remaining employees (your remainder) are assigned to be the cleanup crew.</p>' +
        '<div class="indent">' + Q('HOW MANY WORKERS WILL BE AT CONCESSIONS?', 'concessions', 'md') + Q('HOW MANY WORKERS WILL BE AT TICKET SALES?', 'tickets', 'md') +
        Q('HOW MANY WORKERS WILL BE ASSIGNED TO CLEANUP CREW', 'cleanup', 'md') + '</div>' +
        '<p class="center">Once a month, you select the group of employees that worked together the best and spend $2,250 on a bonus for that ONE group. Each employee in the group gets the same amount of money.</p>' +
        Q('HOW MUCH OF A BONUS DOES EACH WORKER GET?', 'bonus', 'lg') +
        '</section>';
    },
    tutors: (function () {
      var t = {};
      t.groupSize = divT({ a: 72, b: 8, title: 'Employees in each group', why: DIV_WHY_SHARE,
        ask: 'You have <b>72</b> employees split into <b>8</b> equal groups. How many employees are in <b>one</b> group?',
        answer: '<b>9 employees</b> in each group.', checkVisuals: [M(9, 8)] });
      t.nightly = { title: 'Employees working each night',
        ask: '<b>4</b> of the groups work each night, and each group has <b>9</b> employees (your answer above). How many employees work each night?',
        op: MUL_OP, why: '<b>4 equal groups</b> of <b>9</b>, and you want the <b>total</b>, so you <b>multiply</b>.',
        setup: 'Number sentence: ' + eq('9 × 4 = ?'), visuals: [M(9, 4)], answer: '<b>36 employees</b> work each night.',
        check: '4 groups out of 8 is <b>half</b> of the groups, and half of 72 is 36 ✔. You can also divide back: ' + eq('36 ÷ 4 = 9') + ' ✔', checkVisuals: [D(36, 4)] };
      t.hours = divT({ a: 342, b: 9, title: 'Hours worked per week',
        ask: 'An employee earns <b>$9</b> for every hour of work. In one week, one employee earns <b>$342</b>. How many <b>hours</b> did they work?',
        why: 'Each hour adds an equal <b>$9</b> piece to the <b>$342</b>. To find how many $9 pieces (hours) fit into $342, you <b>divide</b>.',
        answer: '<b>38 hours</b> per week.' });
      t.totalHours = { title: 'Total hours for all employees',
        ask: 'All <b>72</b> employees work <b>38</b> hours each week (your last answer). How many hours do they work <b>all together</b>?',
        op: MUL_OP, why: '<b>72 equal groups</b> of <b>38 hours</b>, and you want the <b>total</b>, so you <b>multiply</b>.',
        setup: 'Number sentence: ' + eq('72 × 38 = ?') + ' Because 38 has two digits, make two rows (one for the 8 ones, one for the 3 tens), then add.',
        visuals: [M(72, 38)], answer: '<b>2,736 hours</b> in total.',
        check: 'Divide the total by 72 employees. You should get back 38 hours: ' + eq('2,736 ÷ 72 = 38') + ' ✔', checkVisuals: [D(2736, 72)],
        flag: '“All of your employees” means all <b>72</b> (each one earns $342 a week, so each one works 38 hours). If your teacher meant only the 36 who work on one night, it would be 36 × 38 = 1,368.' };
      t.eachTheatre = { title: 'Workers at each theatre',
        ask: 'Each night <b>36</b> employees work (your earlier answer). <b>One fourth</b> of them work IN a theatre. Those workers are shared among your <b>9</b> theatres. How many workers are at <b>each</b> theatre?',
        op: 'Division ( ÷ ), two times',
        why: '“One fourth” means split into <b>4 equal parts</b> and take <b>1</b> part, so you <b>divide by 4</b>. Then you share those workers equally among 9 theatres, so you <b>divide by 9</b>.',
        setup: '<b>Step A:</b> ' + eq('36 ÷ 4 = ?') + ' workers in theatres. <b>Step B:</b> share them: ' + eq('? ÷ 9 = ?') + ' per theatre.',
        visuals: [D(36, 4), D(9, 9)],
        answer: '<b>1 worker at each theatre.</b> (9 workers work in theatres all together, 1 in each of the 9 theatres.)',
        check: eq('1 × 9 = 9') + ' workers in theatres, and ' + eq('9 × 4 = 36') + ' ✔ so 9 really is one fourth of 36.', checkVisuals: [M(9, 4)], flag: WORKER_FLAG };
      t.notInTheatre = { title: 'Employees NOT in a theatre',
        ask: 'Of the <b>36</b> employees working tonight, <b>9</b> work in theatres (from the last question). How many are <b>not</b> working in a theatre?',
        op: 'Subtraction ( − )', why: 'You are <b>taking away</b> the 9 theatre workers from the 36 workers to see how many are left. Taking away is <b>subtraction</b>.',
        setup: 'Number sentence: ' + eq('36 − 9 = ?'), visuals: [S(36, 9)], answer: '<b>27 employees</b> are not working in a theatre.',
        check: 'Add back: ' + eq('27 + 9 = 36') + ' ✔', checkVisuals: [A([27, 9])], flag: WORKER_FLAG };
      var split = function (title, place) {
        return divT({ a: 27, b: 2, title: title, why: DIV_WHY_SHARE,
          ask: 'The <b>27</b> employees who are not in a theatre are divided <b>equally</b> between <b>2</b> jobs: concessions and ticket sales. How many go to ' + place + '?',
          after: '27 ÷ 2 = <b>13 R 1</b>. Each job gets <b>13</b> workers. The <b>1</b> left over (the remainder) becomes the cleanup crew.',
          answer: '<b>13 workers</b> at ' + place + '.',
          check: eq('13 + 13 = 26') + ', and 26 + 1 (cleanup) = 27 ✔', checkVisuals: [M(13, 2)], flag: WORKER_FLAG });
      };
      t.concessions = split('Workers at concessions', 'concessions');
      t.tickets = split('Workers at ticket sales', 'ticket sales');
      t.cleanup = divT({ a: 27, b: 2, title: 'Cleanup crew', op: 'Division ( ÷ ): the remainder',
        ask: 'After splitting the 27 workers equally between concessions and ticket sales, the workers <b>left over</b> (the <b>remainder</b>) are the cleanup crew. How many is that?',
        why: 'The remainder is what is left over after you divide into equal groups. So you divide 27 by 2 and look at the <b>remainder</b>.',
        answer: '<b>1 worker</b> on the cleanup crew (the remainder of 27 ÷ 2).',
        check: '13 (concessions) + 13 (ticket sales) + 1 (cleanup) = 27 ✔', checkVisuals: [A([13, 13, 1])], flag: WORKER_FLAG });
      t.bonus = divT({ a: 2250, b: 9, title: 'Bonus for each worker', why: DIV_WHY_SHARE,
        ask: 'You spend <b>$2,250</b> on a bonus for <b>one</b> group. Every person in that group gets the same amount. How many people are in one group? <b>9</b> (your first answer on this page). How much does each person get?',
        answer: '<b>$250</b> for each worker.' });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 5 — MOVIE MADNESS / THE MOVIES
     ===================================================================== */
  var SALES5 = [['SHREK', 5, 4575], ['HARRY POTTER', 7, 3164], ['HUNGER GAMES', 9, 8865], ['PERCY JACKSON', 9, 6786]];
  function k5(n) { return 'sold-' + n.toLowerCase().replace(/ /g, '-'); }
  W.push({
    n: 5, title: 'MOVIE MADNESS', short: 'Movie Madness', box: 'The Movies', skill: 'Division: tickets sold',
    html: function () {
      var reels = G.reel() + G.reel() + G.reel();
      return '<h1 class="ws-title">MOVIE MADNESS</h1>' +
        '<p class="ws-intro">Everyone comes to see the movies! Start calculating to collect some data on movie statistics.</p>' +
        '<section class="box">' +
        '<div class="box-head reels"><span class="reel-row">' + reels + '</span><h2>THE MOVIES</h2><span class="reel-row">' + reels + '</span></div>' +
        '<p class="center">The new Disney movie came out on Friday. Over the weekend, your theatre sold $16,107 worth of tickets.</p>' +
        Q('IF TICKETS ARE $7/EACH, HOW MANY TICKETS DID YOU SELL?', 'disney', 'md') +
        '<p class="center">During the matinee hour, your theatre made $1,415.</p>' +
        Q('IF TICKETS WERE SOLD FOR $5/EACH DURING THAT TIME, HOW MANY TICKETS DID YOU SELL?', 'matinee', 'md', 'centered') +
        Q('HOW MANY FULL MOVIE THEATRES DID YOU HAVE DURING THAT TIME?', 'fullTheatres', 'sm', 'centered') +
        '<p class="center">3D movie prices are the most expensive tickets, costing $9 per ticket!<br>You sold $4,095 worth of tickets during the first showing of Divergent.</p>' +
        Q('HOW MANY TICKETS DID YOU SELL', 'divergent', 'md', 'centered') +
        '<h3 class="chart-title">Fill in the chart below to find out more about sales!</h3>' +
        '<table class="ws-table"><thead><tr><th scope="col">MOVIE</th><th scope="col">PRICE/TICKET</th><th scope="col">DAILY SALES TOTAL</th><th scope="col"># OF TICKETS SOLD</th></tr></thead><tbody>' +
        SALES5.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>$' + r[1] + '</td><td>$' + fmt(r[2]) + '</td><td class="blank">' + F(k5(r[0]), '# of tickets sold: ' + r[0], 'cell') + '</td></tr>'; }).join('') +
        '</tbody></table></section>';
    },
    tutors: (function () {
      var t = {};
      var TIX_WHY = 'Every ticket is an equal piece of the money. To find how many tickets (equal pieces) are in the total, you <b>divide</b>: <b>money earned ÷ price of one ticket = number of tickets</b>.';
      t.disney = divT({ a: 16107, b: 7, title: 'Disney movie tickets', why: TIX_WHY,
        ask: 'Over the weekend you sold <b>$16,107</b> of tickets, and each ticket costs <b>$7</b>. How many tickets did you sell?',
        after: 'Notice the <b>0</b> in the answer: when 7 doesn’t fit into 0, you write 0 on top to hold the tens place. Don’t skip it!',
        answer: '<b>2,301 tickets.</b>' });
      t.matinee = divT({ a: 1415, b: 5, title: 'Matinee tickets', why: TIX_WHY,
        ask: 'During the matinee hour you made <b>$1,415</b>, and tickets were <b>$5</b> each. How many tickets did you sell?',
        answer: '<b>283 tickets.</b>' });
      t.fullTheatres = divT({ a: 283, b: 160, title: 'Full movie theatres',
        ask: 'You sold <b>283</b> matinee tickets (your last answer). Each theatre holds <b>160</b> people (from Designing a Theatre). How many theatres were <b>completely full</b>?',
        why: 'You want to know how many <b>groups of 160</b> fit into 283. That is <b>division</b>. The remainder is the people in a theatre that is only partly full.',
        after: '283 ÷ 160 = <b>1 R 123</b>. One theatre is full with 160 people. The other 123 people are in a second theatre that is <b>not</b> full (it has room for 160).',
        answer: '<b>1 full theatre.</b>',
        check: eq('1 × 160 = 160') + ' and ' + eq('160 + 123 = 283') + ' ✔. Two full theatres would need 2 × 160 = 320 people, and you only have 283.',
        checkVisuals: [A([160, 123])],
        flag: 'This question uses the <b>160 seats per theatre</b> from Designing a Theatre, which this page does not repeat. Since 283 is not a multiple of 160, only 1 theatre is completely full and the answer is not an even division.' });
      t.divergent = divT({ a: 4095, b: 9, title: 'Divergent 3D tickets', why: TIX_WHY,
        ask: '3D tickets cost <b>$9</b> each. You sold <b>$4,095</b> of tickets for the first showing of Divergent. How many tickets did you sell?',
        answer: '<b>455 tickets.</b>' });
      SALES5.forEach(function (r) {
        t[k5(r[0])] = divT({ a: r[2], b: r[1], title: '# of tickets sold: ' + r[0], why: TIX_WHY,
          ask: '<b>' + r[0] + '</b> made <b>$' + fmt(r[2]) + '</b> in one day, and each ticket costs <b>$' + r[1] + '</b>. How many tickets were sold?',
          answer: '<b>' + fmt(r[2] / r[1]) + ' tickets.</b>' });
      });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 6 — MOVIE MADNESS 2 (length table)
     ===================================================================== */
  var LEN6 = [['SHREK', null, 8, 744], ['HARRY POTTER', null, 3, 456], ['HUNGER GAMES', null, 6, 852], ['PERCY JACKSON', 119, 18, null],
    ['PRINCESS DIARIES', null, 9, 1035], ['STAR WARS', null, 6, 816], ['TRANSFORMERS', null, 34, 5338]];
  function k6(n) { return n.toLowerCase().replace(/ /g, '-'); }
  W.push({
    n: 6, title: 'MOVIE MADNESS 2', short: 'Movie Madness 2', box: 'Movie lengths', skill: 'Division and multiplication: minutes',
    html: function () {
      return '<h1 class="ws-title">MOVIE MADNESS 2</h1>' +
        '<p class="ws-intro">Timing is everything! Complete the table below to find out more about the length of the movies you are showing.</p>' +
        '<table class="ws-table tall"><thead><tr><th scope="col">MOVIE</th><th scope="col">LENGTH<br>(IN MINUTES)</th><th scope="col">TIMES PLAYED<br>WEEKLY</th><th scope="col">TOTAL MINUTES<br>PLAYED</th></tr></thead><tbody>' +
        LEN6.map(function (r) {
          return '<tr><th scope="row">' + r[0] + '</th>' +
            (r[1] ? '<td>' + r[1] + '</td>' : '<td class="blank">' + F('len-' + k6(r[0]), 'Length in minutes: ' + r[0], 'cell') + '</td>') +
            '<td>' + r[2] + '</td>' +
            (r[3] ? '<td>' + fmt(r[3]) + '</td>' : '<td class="blank">' + F('total-' + k6(r[0]), 'Total minutes played: ' + r[0], 'cell') + '</td>') + '</tr>';
        }).join('') + '</tbody></table>' +
        '<div class="art-row"><span class="movie-night">MOVIE<br>NIGHT</span>' + G.reel() + G.popcorn() + '</div>';
    },
    tutors: (function () {
      var t = {};
      LEN6.forEach(function (r) {
        var name = r[0];
        if (r[3]) {
          var o = { a: r[3], b: r[2], title: 'Length of ' + name,
            ask: '<b>' + name + '</b> played <b>' + r[2] + '</b> times this week, for <b>' + fmt(r[3]) + '</b> minutes in total. How long is the movie, one showing, in minutes?',
            why: 'The total minutes are made of <b>' + r[2] + ' equal showings</b>. To find the length of one showing, <b>divide</b>: <b>total minutes ÷ times played = length</b>.',
            answer: '<b>' + (r[3] / r[2]) + ' minutes</b> long.' };
          if (r[2] === 34) {
            o.after = '<b>Tip for 2-digit divisors:</b> estimate! 34 is close to 30. For 193, think “30 × 6 = 180”, then test: 34 × 6 = 204 is too big, so try 5: 34 × 5 = 170 ✔. Keep a list of 34 × 1 through 34 × 9 on scrap paper to help.';
            o.checkVisuals = [M(157, 34)];
          }
          t['len-' + k6(name)] = divT(o);
        } else {
          t['total-' + k6(name)] = { title: 'Total minutes: ' + name,
            ask: '<b>' + name + '</b> is <b>119</b> minutes long and played <b>18</b> times this week. How many minutes did it play in total?',
            op: MUL_OP, why: '<b>18 equal showings</b> of <b>119 minutes</b>, and you want the <b>total</b>, so you <b>multiply</b>: <b>length × times played = total minutes</b>.',
            setup: 'Number sentence: ' + eq('119 × 18 = ?') + ' Because 18 has two digits, make two rows (one for the 8 ones, one for the 1 ten), then add.',
            visuals: [M(119, 18)], answer: '<b>2,142 minutes</b> in total.',
            check: 'Divide the total by 18 showings. You should get back 119: ' + eq('2,142 ÷ 18 = 119') + ' ✔', checkVisuals: [D(2142, 18)] };
        }
      });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 7 — FOOD AND FANFARE
     ===================================================================== */
  var FOOD7 = [['HOT DOG', 'hot dogs', 4, 3600, 'hot dog'], ['DRINK', 'drinks (sodas)', 5, 6075, 'drink'], ['POPCORN', 'popcorn buckets', 6, 15276, 'popcorn bucket'], ['NACHOS', 'orders of nachos', 6, 3384, 'order of nachos'], ['CANDY', 'boxes of candy', 3, 2955, 'box of candy']];
  function k7(n) { return n.toLowerCase().replace(/ /g, '-'); }
  W.push({
    n: 7, title: 'FOOD AND FANFARE', short: 'Food and Fanfare', box: 'The Food', skill: 'Division and equations: concessions',
    html: function () {
      var menu = [[G.hotdog(), 'Hot Dog', '$4'], [G.soda(), 'Soda', '$5'], [G.popcorn(), 'Popcorn', '$6'], [G.nachos(), 'Nachos', '$6'], [G.candy(), 'Candy', '$3/box']];
      var puffs = G.puff() + G.puff() + G.puff();
      return '<h1 class="ws-title">FOOD AND FANFARE</h1>' +
        '<p class="ws-intro">A concession stand is a big money maker for your theatre! Movie theatres are notorious for having high prices, and your theatre will not be an exception. Get calculating!</p>' +
        '<div class="menu">' + menu.map(function (m) { return '<figure>' + m[0] + '<figcaption>' + m[1] + '<br><b>' + m[2] + '</b></figcaption></figure>'; }).join('') + '</div>' +
        '<section class="box">' +
        '<div class="box-head"><span class="reel-row">' + puffs + '</span><h2>THE FOOD</h2><span class="reel-row">' + puffs + '</span></div>' +
        '<table class="ws-table"><thead><tr><th scope="col">FOOD</th><th scope="col">$ EARNED/WEEK</th><th scope="col" class="wide">EQUATION</th><th scope="col">AMOUNT (#)<br>SOLD</th></tr></thead><tbody>' +
        FOOD7.map(function (r) {
          return '<tr><th scope="row">' + r[0] + '</th><td>$' + fmt(r[3]) + '</td><td class="blank">' + F('eq-' + k7(r[0]), 'Equation: ' + r[0], 'cell') + '</td><td class="blank">' + F('amt-' + k7(r[0]), 'Amount sold: ' + r[0], 'cell') + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p class="center">The Carsey family ate 2,268 calories worth of hot dogs. If they ate a total of four hot dogs, how many calories are in each hot dog?</p>' +
        '<div class="right">' + F('calories', 'Calories in each hot dog', 'lg') + '</div>' +
        '<div class="center">' + puffs + '</div>' +
        '<p class="center">At the release of the new Harry Potter movie, your theatre sets an all time record amount of popcorn sold: $3,402 worth of popcorn. How many popcorn buckets did you sell that day?</p>' +
        '<div class="right">' + F('buckets', 'Popcorn buckets sold that day', 'lg') + '</div>' +
        '</section>';
    },
    tutors: (function () {
      var t = {};
      FOOD7.forEach(function (r) {
        var q = r[3] / r[2], why = 'Each ' + r[4] + ' sold adds an equal <b>$' + r[2] + '</b> to the money. To find how many were sold, <b>divide</b>: <b>money earned ÷ price of one = amount sold</b>.';
        var flag = r[0] === 'DRINK' ? 'The table says <b>DRINK</b>, but the price list above shows <b>Soda $5</b> (there is no item called “drink”). Use <b>$5</b>: the drink is the soda.' : null;
        var priceNote = 'Find the price in the menu at the top of the page: <b>' + (r[0] === 'DRINK' ? 'Soda' : r[0].charAt(0) + r[0].slice(1).toLowerCase()) + ' $' + r[2] + (r[0] === 'CANDY' ? '/box' : '') + '</b>. ';
        t['eq-' + k7(r[0])] = divT({ a: r[3], b: r[2], title: 'Equation: ' + r[0], why: why, flag: flag,
          ask: 'In the <b>EQUATION</b> box, write a <b>number sentence</b> that shows how to find how many ' + r[1] + ' were sold. You earned <b>$' + fmt(r[3]) + '</b> this week.',
          setup: priceNote + 'Then write: <b>money earned ÷ price = amount sold</b>, using the real numbers: ' + eq(fmt(r[3]) + ' ÷ ' + r[2] + ' = ?') + ' Now solve it to finish the equation.',
          answer: 'A great equation: <b>' + fmt(r[3]) + ' ÷ ' + r[2] + ' = ' + fmt(q) + '</b>. (These also show the same idea: ' + r[2] + ' × ' + fmt(q) + ' = ' + fmt(r[3]) + ', or ' + r[2] + ' × n = ' + fmt(r[3]) + '.) Then write ' + fmt(q) + ' in the AMOUNT (#) SOLD box.' });
        t['amt-' + k7(r[0])] = divT({ a: r[3], b: r[2], title: 'Amount sold: ' + r[0], why: why, flag: flag,
          ask: 'You earned <b>$' + fmt(r[3]) + '</b> from ' + r[1] + ' this week. How many ' + r[1] + ' did you sell?',
          setup: priceNote + 'Number sentence (the same one as your EQUATION box): ' + eq(fmt(r[3]) + ' ÷ ' + r[2] + ' = ?'),
          answer: '<b>' + fmt(q) + ' ' + r[1] + '.</b>' });
      });
      t.calories = divT({ a: 2268, b: 4, title: 'Calories in each hot dog', why: DIV_WHY_SHARE,
        ask: 'The Carsey family ate <b>4</b> hot dogs with <b>2,268</b> calories in all. Every hot dog has the same calories. How many calories are in <b>one</b> hot dog?',
        answer: '<b>567 calories</b> in each hot dog.' });
      t.buckets = divT({ a: 3402, b: 6, title: 'Popcorn buckets sold',
        ask: 'You sold <b>$3,402</b> of popcorn in one day, and each popcorn bucket costs <b>$6</b> (from the menu). How many buckets did you sell?',
        why: 'Every bucket adds an equal <b>$6</b>. Money earned ÷ price of one = number sold, so you <b>divide</b>.',
        answer: '<b>567 popcorn buckets.</b>',
        after: 'Did you notice? This answer is 567, the same as the hot dog calories answer. That is just a coincidence. Both are correct!' });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 8 — VIDEO ARCADE VACATION
     ===================================================================== */
  var GAMES8 = [['PAC MAN', 2, 1126], ['MOTORCYCLE RACING', 3, 1956], ['DEAL OR NO DEAL', 4, 1408], ['AIR HOCKEY', 2, 914], ['SKEE-BALL', 2, 1952], ['BASKETBALL HOOPS', 3, 2223], ['SLEDGEHAMMER', 2, 574]];
  function k8(n) { return 'turns-' + n.toLowerCase().replace(/[^a-z]+/g, '-'); }
  W.push({
    n: 8, title: 'VIDEO ARCADE VACATION', short: 'Video Arcade Vacation', box: 'Video Game Fortune', skill: 'Division: arcade turns and earnings',
    html: function () {
      return '<h1 class="ws-title">VIDEO ARCADE VACATION</h1>' +
        '<p class="ws-intro">Take a break from the movies and start looking at your video game arcade inside of your theatre!</p>' +
        '<table class="ws-table"><thead><tr><th scope="col">VIDEO GAME</th><th scope="col">COST PER TURN</th><th scope="col">$ EARNED WEEKLY</th><th scope="col">NUMBER OF TURNS</th></tr></thead><tbody>' +
        GAMES8.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>$' + r[1] + '</td><td>$' + fmt(r[2]) + '</td><td class="blank">' + F(k8(r[0]), 'Number of turns: ' + r[0], 'cell') + '</td></tr>'; }).join('') +
        '</tbody></table>' +
        '<section class="box">' +
        '<div class="box-head"><h2>VIDEO GAME FORTUNE</h2></div>' +
        '<p class="center">You spent $85,488 building your arcade. It takes you 8 weeks to make back the money you spent building it. How much do you earn per week at your video arcade?</p>' +
        '<div class="with-art"><div class="grow center">' + F('arcadeWeekly', 'Money earned per week at the video arcade', 'lg') + '</div>' + G.controller() + '</div>' +
        '<p class="center">You decide you want to add a stuffed animal crane machine to your arcade. Each stuffed animal you purchase is $4 and you spend $4,140 on animals. How many stuffed animals did you purchase?</p>' +
        '<div class="center">' + F('animals', 'Stuffed animals purchased', 'lg') + '</div>' +
        '</section>';
    },
    tutors: (function () {
      var t = {};
      GAMES8.forEach(function (r) {
        t[k8(r[0])] = divT({ a: r[2], b: r[1], title: 'Number of turns: ' + r[0],
          ask: '<b>' + r[0] + '</b> costs <b>$' + r[1] + '</b> per turn and earned <b>$' + fmt(r[2]) + '</b> this week. How many turns did people play?',
          why: 'Every turn adds an equal <b>$' + r[1] + '</b>. To find how many turns are in the total, <b>divide</b>: <b>money earned ÷ cost per turn = number of turns</b>.',
          answer: '<b>' + fmt(r[2] / r[1]) + ' turns.</b>' });
      });
      t.arcadeWeekly = divT({ a: 85488, b: 8, title: 'Arcade earnings per week', why: DIV_WHY_SHARE,
        ask: 'The arcade cost <b>$85,488</b> to build. It takes <b>8 weeks</b> of earnings to make all that money back, earning the same amount each week. How much do you earn in <b>one</b> week?',
        after: 'Watch the <b>0</b> in the answer: 8 doesn’t fit into 5, so a 0 goes on top in the thousands place.',
        answer: '<b>$10,686</b> per week.',
        flag: 'Interesting detail: the weekly amounts in the table above add up to <b>$10,153</b>, not $10,686. The two parts of this page use different numbers. That does not change this answer ($85,488 ÷ 8 = $10,686), but it matters on the Extensions and Reflections page.' });
      t.animals = divT({ a: 4140, b: 4, title: 'Stuffed animals purchased',
        ask: 'Each stuffed animal costs <b>$4</b>, and you spend <b>$4,140</b>. How many stuffed animals did you buy?',
        why: 'Each animal uses up an equal <b>$4</b> of the $4,140. To find how many $4 pieces fit, <b>divide</b>.',
        after: 'Watch the <b>0</b> in the answer: after 4 goes into 4, the next digit is 1, and 4 doesn’t fit into 1, so write 0 on top.',
        answer: '<b>1,035 stuffed animals.</b>' });
      return t;
    })()
  });

  /* =====================================================================
     WORKSHEET 9 — EXTENSIONS AND REFLECTIONS
     ===================================================================== */
  W.push({
    n: 9, title: 'EXTENSIONS AND REFLECTIONS', short: 'Extensions and Reflections', box: 'Reflections', skill: 'Graphing, adding, doubling and explaining',
    html: function () {
      var g = '<div class="graph-maker" data-graph>' +
        '<div class="gm-inputs"><label class="gm-title">Graph title ' + '<input type="text" class="field" id="f-gTitle" data-id="gTitle" aria-label="Graph title" autocomplete="off"></label>' +
        '<table class="gm-table"><thead><tr><th>Label</th><th>Number</th></tr></thead><tbody>';
      for (var i = 1; i <= 6; i++) g += '<tr><td><input type="text" class="field" id="f-gL' + i + '" data-id="gL' + i + '" aria-label="Bar ' + i + ' label" autocomplete="off"></td><td><input type="text" class="field" id="f-gV' + i + '" data-id="gV' + i + '" aria-label="Bar ' + i + ' number" inputmode="numeric" autocomplete="off"></td></tr>';
      g += '</tbody></table></div><div class="gm-chart" aria-live="polite"></div><div class="gm-blank" aria-hidden="true"></div></div>';
      return '<h1 class="ws-title">EXTENSIONS AND<br>REFLECTIONS</h1>' +
        '<div class="ext-grid">' +
        '<section class="ext-box ext-graph"><span class="corner-art tl">' + G.popcorn() + '</span><div class="ext-head"><p>Choose any of the data you have figured from the previous pages and graph it using a graph of your choice.</p><button type="button" class="q" data-help="graph" aria-label="Ask the teacher about making a graph" title="Ask the teacher">?</button></div>' + g + '</section>' +
        '<section class="ext-box"><span class="corner-art br">' + G.clapper() + '</span><p>Suppose your theatre picked up steam, and you doubled your weekly money at the Arcade, Movies, and Concession Stand. How much money would you make at all three in a week?</p>' +
        '<div class="qline"><span class="qlabel">Answer:</span>' + F('double', 'Money made at all three in a week, doubled', 'lg') + '</div>' + TA('doubleWork', 'Show your work for the doubled weekly money', 5, 'Show your work here…') + '</section>' +
        '<section class="ext-box"><span class="corner-art bc">' + G.ticket(-4) + '</span><p>List at least three more items that you would need to use math to calculate in a theatre. Bonus: Make sample tables with the made-up data!</p>' + TA('items', 'Three more items to calculate, and a bonus sample table', 7) + '</section>' +
        '<section class="ext-box"><p>If you had been given the option to add more or less theatres to your theatre, would you have? Why or why not?</p>' + TA('theatres', 'Would you add more or fewer theatres? Why or why not?', 7) + '</section>' +
        '</div>';
    },
    tutors: (function () {
      var t = {};
      t.graph = { title: 'Make a graph of your data', creative: true,
        ask: 'Pick <b>one set of numbers</b> you found on the earlier worksheets and show it as a <b>graph</b>. You choose which data and which kind of graph.',
        op: 'No calculating: you are showing data', why: 'A graph is a picture of numbers. It helps people compare them quickly, like seeing which game is played the most.',
        setup: '<b>How to make a bar graph:</b><ol>' +
          '<li><b>Choose data</b> with a label and a number for each item. Great choice: the <b>Number of Turns</b> from Video Arcade Vacation (Pac Man, Air Hockey, Skee-Ball, and so on), or <b># of Tickets Sold</b> from Movie Madness.</li>' +
          '<li><b>Give it a title</b>, like “Arcade Turns in One Week.”</li>' +
          '<li><b>Type each label and its number</b> into the table (up to 6 bars). The graph draws itself!</li>' +
          '<li><b>On paper:</b> draw two lines (axes). Write the labels along the bottom. Choose a <b>scale</b> that counts by equal jumps (like 0, 200, 400, 600…) up the side so your biggest number fits. Then draw each bar up to its number.</li></ol>' +
          'Other graph ideas: a <b>pictograph</b> (one popcorn picture = 100 buckets) or a <b>line plot</b>.',
        answer: 'Any graph is correct if it has a <b>title</b>, <b>labels</b>, a <b>scale</b> with equal jumps, and bars that match your numbers.',
        check: 'Point at your tallest bar. Is it the biggest number in your table? Point at the shortest. Is it the smallest? If yes, your graph tells the truth!' };
      var dblFlag = 'This question is open-ended in the original. The worksheets never give one single “weekly movie money” number (Movie Madness gives a <b>weekend</b> Disney total and four <b>daily</b> totals). The arcade also has two different weekly numbers: $10,686 (Video Game Fortune) or $10,153 (if you add the arcade table). We chose the clearest numbers below. If your teacher picks different numbers, use the same steps: add one week from each place, then multiply by 2.';
      var dbl = { title: 'Doubling your weekly money',
        ask: 'Imagine your theatre gets <b>twice as busy</b>. Find how much money you make in <b>one week</b> at the <b>Arcade</b>, the <b>Movies</b>, and the <b>Concession Stand</b> together, and then <b>double</b> it.',
        op: 'Addition ( + ), then Multiplication ( × 2 )',
        why: 'Putting three amounts together into one total means <b>adding</b>. “Doubled” means <b>2 times as much</b>, so you <b>multiply by 2</b>.',
        setup: '<b>Step 1: Find one week at each place</b> (from earlier worksheets):<ul>' +
          '<li><b>Arcade:</b> $10,686 per week (Video Game Fortune).</li>' +
          '<li><b>Concession Stand:</b> add the five “$ EARNED/WEEK” amounts from Food and Fanfare: 3,600 + 6,075 + 15,276 + 3,384 + 2,955 (first layout below).</li>' +
          '<li><b>Movies:</b> $16,107, the Disney ticket sales from Movie Madness. It is the only movie money given for more than one day.</li></ul>' +
          '<b>Step 2:</b> add the three places (second layout). <b>Step 3:</b> multiply by 2 (third layout).',
        visuals: [A([3600, 6075, 15276, 3384, 2955]), A([10686, 31290, 16107]), M(58083, 2)],
        answer: 'One normal week: $10,686 + $31,290 + $16,107 = $58,083. Doubled: <b>$116,166 in a week</b> (using the numbers above).',
        check: 'Try it the other way: double each place first, then add. $21,372 + $62,580 + $32,214 = <b>$116,166</b> ✔ Same answer!',
        checkVisuals: [A([21372, 62580, 32214])], flag: dblFlag };
      t.double = dbl;
      t.doubleWork = Object.assign({}, dbl, { title: 'Show your work: doubling', ask: 'Use this box to <b>show your work</b> for the doubling question: write the three weekly amounts, your addition, and your × 2.' + '<br><br>' + dbl.ask });
      t.items = { title: 'More things to calculate', creative: true,
        ask: 'Think of <b>at least three more things</b> in a movie theatre that someone would need math to figure out. For the <b>bonus</b>, make a small table with made-up numbers.',
        op: 'You choose! (Many ideas use × or ÷)', why: 'There is no single right answer. You are thinking like a theatre manager!',
        setup: '<b>Ideas:</b><ul><li>How many <b>popcorn kernels</b> or bags to order each week</li><li><b>Movie start and end times</b> (elapsed time)</li>' +
          '<li>How many <b>parking spaces</b> you need</li><li><b>Electricity</b> or cleaning costs</li><li>How many <b>3D glasses</b> to buy</li><li>How much <b>profit</b> you make (money in − money out)</li></ul>' +
          '<b>Bonus table example</b> (made-up data):<table class="mini"><tr><th>Item</th><th>Number</th><th>Price each</th><th>Total</th></tr><tr><td>3D glasses</td><td>200</td><td>$2</td><td>$400</td></tr><tr><td>Parking signs</td><td>12</td><td>$15</td><td>$180</td></tr></table>',
        answer: 'Any three items where a theatre would really need math are correct.',
        check: 'For each item, ask: “Would I need to add, subtract, multiply, or divide to figure this out?” If yes, it counts! In a bonus table, check each total: number × price each = total.' };
      t.theatres = { title: 'More or fewer theatres?', creative: true,
        ask: 'Would you have built <b>more</b> or <b>fewer</b> than 9 theatres? Tell <b>why</b>. Use numbers from your worksheets to support your opinion!',
        op: 'Your opinion, supported by math (+ and ×)',
        why: 'There is no single right answer. A strong answer gives a reason and <b>uses numbers</b>. Here is some math you could use:',
        setup: '<b>One more theatre</b> would hold 160 more people (10 × 160 = 1,600 seats instead of 1,440). It would also cost at least one film projector ($7,000), one movie screen ($9,856), one light ($125), and 160 seats (160 × $98 = $15,680). Add those costs:',
        visuals: [A([7000, 9856, 125, 15680])],
        after: 'So one extra theatre costs at least <b>$32,661</b> just for those items. Is that worth 160 more seats? You decide!',
        answer: 'Any answer is correct if you clearly say <b>more, fewer, or the same</b>, and explain <b>why</b>, ideally with numbers.',
        check: 'Re-read your answer. Did you (1) give your choice, (2) explain why, and (3) use at least one number? ⭐' };
      return t;
    })()
  });

  window.WORKBOOK = { worksheets: W };
})();
