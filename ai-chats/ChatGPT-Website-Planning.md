# PWA Design Advice

Exported from ChatGPT on Dec 24, 2026 · 16 messages · [Open in ChatGPT](https://chatgpt.com/c/6b2bfe5c-8468-83ec-91f0-0a9dd86fcddd)

---

## You

> 📎 companies.csv (60 KB)

Hey chatgpt I have shortlisted for the round 2 in a internship application of FileSure careers and they wants to built website ( Progressive Web App (PWA) ) from all the participants as 2nd round exam but they also allowed using AI tools to all the applicants so i need to make some impressive and professional PWA but before directly blindly tursting you i want to know , i want to research their Problem statement or can say task so i am pasting here the task content which they provided so please explain me -



\<task>



## The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next

[**Download the company list (CSV)**](https://careers.filesure.in/public/data/companies.csv)



Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).



**Design counts as much as the code.** Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long



\</task>



\<CSV file>&#x20;



I have uploaded



\</CSV file >



\<Your Role >



Act as an senior advisor and explain me the your idea what you want to build which type of design you wants and which type of PWA do you want everything please explain and then after understanding your idea i will put my ideas&#x20;



< / Your Role >



< Output >



explanation in understandable format

some new ideas, features

design format not just usually AI generataed design make some unique ideas&#x20;

if 3D model of something can integrate, AI assistant can integrate



\</Output >

---

## ChatGPT

> **Thinking (summary)**
>
> Inspected company dataset structure

First of all, congratulations, Ayush! Getting shortlisted for Round 2 of the FileSure internship is a good opportunity, especially considering your experience in data analytics, AI integration and web application development.

I agree with your approach. Before generating code using AI, we should understand the problem, the target users, the dataset and the company's expectations. Otherwise, we might end up building a visually attractive application that doesn't actually solve the problem well.

For now, I will act as your **Senior Product Advisor, UI/UX Strategist and Technical Architect**. We will focus on understanding and brainstorming, not implementation. Once we discuss both our ideas, we can finalize the product specification.

# 1. Understanding the problem statement

FileSure is essentially asking you to build an **intelligent company discovery and identification platform**, rather than just a conventional search bar connected to a CSV file.

Consider a Chartered Accountant who wants to find a company's registered information but doesn't know its exact legal name.

| User searches for | Search system should understand |
|---|---|
| Reliance | Reliance-related companies |
| Relaince | Spelling mistake for Reliance |
| ABC Pvt Ltd | ABC Private Limited |
| ABC Industries | Relevant full or partial names |
| A company's previous name | Its current registered identity |
| Company registration number | The corresponding company |

These are illustrative examples, not necessarily companies in your dataset.

The main challenge is that **human search behaviour is imperfect, but company identification needs to be precise.**

### What FileSure is actually evaluating

| Evaluation area | What you need to demonstrate |
|---|---|
| Problem-solving | Understanding imperfect search behaviour |
| Technical skills | Fuzzy search, ranking, filtering and data processing |
| Product thinking | Understanding what information users actually need |
| UI/UX design | Creating an intuitive, professional experience |
| Responsive design | Excellent mobile and desktop usability |
| Edge-case handling | Empty, incorrect and excessively long queries |
| Deployment | Delivering a functional, publicly accessible application |

Their statement that **design counts as much as code** is particularly important. We should treat this as a real product development assignment, not a college coding project.

# 2. Understanding your CSV dataset

I have inspected your uploaded `companies.csv` file. Here is what we are actually working with.

<grid columns={2} gap={3}>
  <grid-item>
    <card gap={1}>
      <caption>Total companies</caption>
      <title size="2xl" tabularNums={true}>600</title>
      <caption>Synthetic company records</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Data attributes</caption>
      <title size="2xl">7</title>
      <caption>Company information fields</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Geographical coverage</caption>
      <title size="2xl">10</title>
      <caption>States and territories</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Companies with old names</caption>
      <title size="2xl">90</title>
      <caption>15% of the dataset</caption>
    </card>
  </grid-item>
</grid>

### Available columns

| Column | Purpose in our application |
|---|---|
| `company_number` | Unique company identification and search |
| `name` | Primary company name search |
| `old_name` | Historical name search |
| `state` | Geographical filtering |
| `incorporated` | Incorporation date and company differentiation |
| `status` | Company status filtering |
| `paid_up_capital_inr` | Financial information and company differentiation |

### Company status distribution

<card gap={3}>
  {#each [{name:"Active",n:339,c:"#16866a"},{name:"Amalgamated",n:91,c:"#6384c4"},{name:"Strike Off",n:85,c:"#c65b54"},{name:"Under Liquidation",n:85,c:"#d39b39"}] as s}
    <box gap={1}>
      <row align="center">
        <text weight="medium">{s.name}</text>
        <spacer/>
        <text tabularNums={true}>{s.n} ({(s.n/6).toFixed(1)}%)</text>
      </row>
      <box height={10} radius="full" background="surface-tertiary">
        <box height={10} radius="full" background={s.c} width={`${s.n/6}%`}/>
      </box>
    </box>
  {/each}
</card>

An important observation is that 510 companies do not have an old name. Also, some historical names belong to more than one record.

Therefore, our search engine cannot simply assume that finding an old name means finding one unique company. It must return and differentiate all relevant matches.

# 3. My proposed product vision

I would like to build a product tentatively named:

<box border radius="xl" padding={5} gap={2}>
  <row align="center">
    <box background="#123d36" radius="lg" size="48px" align="center" justify="center">
      <icon name="scan-search" color="#ffffff" size="3xl"/>
    </box>
    <col gap={0}>
      <title size="2xl">FileSure Discover</title>
      <caption>Intelligent Company Search</caption>
    </col>
  </row>
  <divider/>
  <title size="lg">Every company has an identity. Find the right one.</title>
  A precision-focused company discovery workspace for financial, legal and business professionals.
</box>

This is a proposed name, not an official FileSure product.

I don't want to build a typical dashboard with unnecessary graphs, ten navigation tabs, colourful cards and a chatbot floating everywhere.

Instead, I want to build a **search-first professional workspace** that combines:

- Google's simplicity in searching.
- Linear's clean interface and responsiveness.
- A financial intelligence platform's information hierarchy.
- Intelligent search capabilities.
- Native mobile application behaviour through PWA technology.

The application should make a CA or lawyer feel that they are using a trustworthy professional tool.

# 4. Design philosophy

## 4.1 Visual inspiration

I would take inspiration from the following products, without directly copying them.

<grid columns={2} gap={3}>
  <grid-item>
    <AsyncImage query="Linear app issue search command palette clean minimal interface light mode" aspectRatio="4:3"/>
    **Linear**

    <caption>Typography, spacing and keyboard interactions.</caption>
  </grid-item>
  <grid-item>
    <AsyncImage query="Stripe dashboard light mode clean professional interface search" aspectRatio="4:3"/>
    **Stripe**

    <caption>Professional information hierarchy.</caption>
  </grid-item>
  <grid-item>
    <AsyncImage query="Raycast search command palette search results desktop interface" aspectRatio="4:3"/>
    **Raycast**

    <caption>Instant search and intelligent suggestions.</caption>
  </grid-item>
  <grid-item>
    <AsyncImage query="OpenCorporates company search results company registry interface" aspectRatio="4:3"/>
    **OpenCorporates**

    <caption>Company identity and registry information.</caption>
  </grid-item>
</grid>

## 4.2 Proposed colour palette

I would initially choose a sophisticated light theme with deep forest green accents. Before finalizing, we should study FileSure's actual website and align our design with its branding.

<card gap={3}>
  <row gap={2}>
    {#each [{c:"#123D36",n:"Primary"},{c:"#247A63",n:"Accent"},{c:"#F7F8F5",n:"Canvas"},{c:"#FFFFFF",n:"Surface"},{c:"#192420",n:"Text"}] as p}
      <col flex={1} gap={1}>
        <box background={p.c} height="66px" radius="md" border/>
        <text size="xs" weight="medium">{p.n}</text>
        <caption>{p.c}</caption>
      </col>
    {/each}
  </row>
</card>

| Design element | My preference |
|---|---|
| Heading font | Manrope |
| Body font | Inter |
| Company numbers | IBM Plex Mono |
| Icons | Lucide |
| Border radius | Subtle, 8–12 px |
| Shadows | Minimal and soft |
| Animations | Fast, purposeful micro-interactions |
| Theme | Light by default, optional dark mode |
| Background | Warm off-white |

I would avoid excessive gradients, glassmorphism, neon colours, oversized headings and decorative cards. These are increasingly common in AI-generated websites and would not necessarily suit the target audience.

# 5. Proposed website layout

I would design three primary application states rather than create numerous unnecessary pages.

## 5.1 State 1 — Search landing page

This is the first screen a user sees when opening the application.

<box border radius="xl" clip background="#F7F8F5" theme="light" gap={0}>
  <row background="#FFFFFF" padding={3} align="center">
    <icon name="scan-search" color="#123D36" size="xl"/>
    <title size="md" color="#123D36">filesure<span> / discover</span></title>
    <spacer/>
    <icon name="bookmark" color="#59665f"/>
    <icon name="moon" color="#59665f"/>
    <icon name="menu" color="#59665f"/>
  </row>
  <divider/>
  <box padding={5} gap={4}>
    <svg viewBox="0 0 340 120" width="100%">
      {#each Array.from({length:9},(_,i)=>i) as i}
        <ellipse cx="170" cy="60" rx={20+i*13} ry={12+i*4} transform={`rotate(${i*19} 170 60)`} fill="none" stroke="#8eb9a9" strokeWidth="0.7" opacity="0.55"/>
      {/each}
      {#each [[74,38],[253,35],[112,94],[227,87],[170,12],[283,68],[55,73]] as p}
        <circle cx={p[0]} cy={p[1]} r="4" fill="#247A63"/>
      {/each}
      <circle cx="170" cy="60" r="25" fill="#123D36"/>
      <circle cx="166" cy="55" r="10" fill="none" stroke="white" strokeWidth="2.5"/>
      <path d="M173 63 L182 72" stroke="white" strokeWidth="3" strokeLinecap="round"/>
    </svg>
    <col align="center" gap={1}>
      <caption>COMPANY INTELLIGENCE</caption>
      <title size="2xl" textAlign="center" color="#192420">Find the right company.</title>
      <text size="sm" color="#59665f" textAlign="center">Search by company name, former name or registration number.</text>
    </col>
    <row background="#FFFFFF" border={{size:1,color:"#247A63"}} radius="lg" padding={3} align="center">
      <icon name="search" color="#247A63"/>
      <text color="#87918b" size="sm">Search any company...</text>
      <spacer/>
      <box background="#123D36" radius="md" padding={2}>
        <text color="#FFFFFF" weight="medium" size="sm">Search</text>
      </box>
    </row>
    <row justify="center" wrap="wrap">
      <caption>Try searching:</caption>
      {#each ["Bluepeak","Everline Foods","Manthan"] as v}
        <box border radius="full" padding={{x:2,y:1}} background="#FFFFFF">
          <text size="xs" color="#247A63">{v}</text>
        </box>
      {/each}
    </row>
    <divider color="#DDE5DF"/>
    <grid columns={3}>
      {#each [["600","Companies"],["10","States"],["4","Status types"]] as m}
        <grid-item>
          <col align="center" gap={0}>
            <title size="xl" color="#123D36">{m[0]}</title>
            <caption>{m[1]}</caption>
          </col>
        </grid-item>
      {/each}
    </grid>
  </box>
  <box padding={2} background="#EDF1ED">
    <text size="xs" textAlign="center" color="#59665f">Synthetic demonstration dataset · FileSure Discover concept</text>
  </box>
</box>
<caption>Conceptual landing page wireframe — not the final implemented application.</caption>

The landing page should contain one obvious primary action: searching for a company.

Instead of giving users lengthy instructions, we can show clickable example searches. Users immediately understand what the application does.

## 5.2 State 2 — Intelligent search results

Once the user searches, the landing page transforms into a compact research workspace.

I would avoid navigating to a completely unrelated-looking page. The transition should feel natural and continuous.

<box border radius="xl" clip theme="light" background="#F7F8F5" gap={0}>
  <row padding={3} background="#FFFFFF" align="center">
    <icon name="scan-search" color="#123D36" size="lg"/>
    <title size="sm" color="#123D36">FileSure Discover</title>
    <spacer/>
    <icon name="bookmark" color="#59665f"/>
    <icon name="moon" color="#59665f"/>
  </row>
  <divider/>
  <box padding={3} gap={3}>
    <row border={{size:1,color:"#247A63"}} background="#FFFFFF" radius="md" padding={3}>
      <icon name="search" color="#247A63"/>
      <text>Everline Foods</text>
      <spacer/>
      <icon name="x" color="#87918b"/>
    </row>
    <row wrap="wrap">
      <box border background="#FFFFFF" padding={2} radius="md">
        <row align="center">
          <icon name="map-pin" size="xs"/>
          <text size="xs">All states</text>
          <icon name="chevron-down" size="xs"/>
        </row>
      </box>
      <box border background="#FFFFFF" padding={2} radius="md">
        <row align="center">
          <text size="xs">All statuses</text>
          <icon name="chevron-down" size="xs"/>
        </row>
      </box>
      <spacer/>
      <box padding={2}>
        <row align="center">
          <text size="xs">Relevance</text>
          <icon name="arrow-down-wide-narrow" size="xs"/>
        </row>
      </box>
    </row>
    <caption>Historical name match</caption>
    <box background="#FFFFFF" border radius="lg" padding={3} gap={3}>
      <row align="start">
        <box size="40px" radius="md" background="#E9F1EB" align="center" justify="center">
          <icon name="building-2" color="#123D36" size="xl"/>
        </box>
        <col flex={1} gap={1}>
          <text weight="semibold" color="#123D36">Quillon Agro India Private Limited</text>
          <text size="xs" color="#59665f">U91543WB1991PTC100411</text>
        </col>
        <icon name="bookmark" color="#87918b"/>
      </row>
      <box background="#F4F6F2" radius="sm" padding={2}>
        <row align="center">
          <icon name="history" size="sm" color="#247A63"/>
          <text size="sm">Formerly: **Everline Foods** Pvt Ltd</text>
        </row>
      </box>
      <grid columns={2} gap={3}>
        <grid-item>
          <caption>State</caption>
          <text size="sm">West Bengal</text>
        </grid-item>
        <grid-item>
          <caption>Company status</caption>
          <text size="sm" color="#247A63">● Active</text>
        </grid-item>
        <grid-item>
          <caption>Incorporated</caption>
          <text size="sm">4 October 1991</text>
        </grid-item>
        <grid-item>
          <caption>Paid-up capital</caption>
          <text size="sm">₹4.74 Cr</text>
        </grid-item>
      </grid>
      <divider/>
      <row align="center">
        <text size="xs" color="#247A63">Matched former company name</text>
        <spacer/>
        <text size="sm" weight="medium" color="#123D36">View company</text>
        <icon name="arrow-up-right" size="sm" color="#123D36"/>
      </row>
    </box>
  </box>
</box>
<caption>Search result concept using a real record from your uploaded synthetic dataset.</caption>

Notice how the result tells the user **why the company appeared**, rather than simply displaying its name.

This is particularly useful when searching for a former name that is completely different from the current name.

## 5.3 State 3 — Company identity panel

Instead of opening another full page every time, clicking a company could open a side panel on desktop and a full-screen sheet on mobile.

<box border radius="xl" clip theme="light" background="#FFFFFF" gap={0}>
  <row padding={3} align="center">
    <caption>COMPANY PROFILE</caption>
    <spacer/>
    <icon name="x" color="#59665f"/>
  </row>
  <divider/>
  <box padding={4} gap={3}>
    <box size="48px" background="#E9F1EB" radius="lg" align="center" justify="center">
      <icon name="building-2" color="#123D36" size="3xl"/>
    </box>
    <title size="xl" color="#123D36">Quillon Agro India Private Limited</title>
    <text size="sm" color="#59665f">U91543WB1991PTC100411</text>
    <text color="#247A63" size="sm">● Active</text>
    <divider/>
    <title size="md">Company information</title>
    {#each [["Registered state","West Bengal"],["Incorporation date","4 October 1991"],["Paid-up capital","₹4,74,00,000"],["Company number","U91543WB1991PTC100411"]] as v}
      <row align="center">
        <caption>{v[0]}</caption>
        <spacer/>
        <text size="sm" weight="medium">{v[1]}</text>
      </row>
    {/each}
    <divider/>
    <title size="md">Company name history</title>
    <list connector="solid" marker="number">
      <list-item>
        <caption>Former registered name</caption>
        **Everline Foods Pvt Ltd**
      </list-item>
      <list-item>
        <caption>Current registered name</caption>
        **Quillon Agro India Private Limited**
      </list-item>
    </list>
    <row>
      <box flex={1} background="#123D36" radius="md" padding={3} align="center">
        <row align="center">
          <icon name="copy" color="#FFFFFF" size="sm"/>
          <text color="#FFFFFF" size="sm">Copy details</text>
        </row>
      </box>
      <box flex={1} border radius="md" padding={3} align="center">
        <row align="center">
          <icon name="bookmark" size="sm"/>
          <text size="sm">Save company</text>
        </row>
      </box>
    </row>
  </box>
</box>

We can show the former and current name, but we cannot provide the date of the name change because that information is not available in the CSV.

# 6. The most important feature — Intelligent search engine

This is where we can differentiate ourselves technically.

I would not rely on a simple JavaScript `.includes()` function. Instead, I would build a hybrid search engine.

<box border radius="xl" padding={3}>
  <svg viewBox="0 0 340 450" width="100%">
    {#each [{y:5,t:"User search query",s:"Name, old name or company number"},{y:80,t:"Query normalization",s:"Case, punctuation, abbreviations"},{y:155,t:"Hybrid search engine",s:"Exact, prefix, token and fuzzy search"},{y:230,t:"Relevance ranking",s:"Prioritize the strongest matches"},{y:305,t:"State and status filters",s:"Apply selected constraints"},{y:380,t:"Explainable search results",s:"Highlight matches and match reasons"}] as n,i}
      <rect x="18" y={n.y} width="304" height="58" rx="9" fill={i===0||i===5?"#123D36":"#E9F1EB"} stroke="#91ADA0" strokeWidth="0.7"/>
      <text x="170" y={n.y+23} fontSize="12" fontWeight="600" textAnchor="middle" fill={i===0||i===5?"#FFFFFF":"#123D36"}>{n.t}</text>
      <text x="170" y={n.y+41} fontSize="10" textAnchor="middle" fill={i===0||i===5?"#CDE2D8":"#52665B"}>{n.s}</text>
      {#if i!==5}
        <path d={`M170 ${n.y+58} v15 m-4 -5 l4 5 l4 -5`} stroke="#78968A" fill="none" strokeWidth="1.5"/>
      {/if}
    {/each}
  </svg>
</box>

### Search capabilities

| Search type | Example using your dataset |
|---|---|
| Exact name | Bluepeak Infra India Limited |
| Partial name | Bluepeak |
| Typo tolerance | Blup eak Infra |
| Case insensitive | BLUEPEAK INFRA |
| Abbreviation | Quillon Agro India Pvt Ltd |
| Historical name | Everline Foods Pvt Ltd |
| Company number | U91543WB1991PTC100411 |
| Partial number | 100411 |
| Word-order variation | Infra Bluepeak India |

### Relevance ranking

Not every search match should have the same priority.

| Match type | Proposed priority |
|---|---|
| Exact company number | Highest |
| Exact current name | Very high |
| Exact historical name | Very high |
| Partial company number | High |
| Current name prefix | High |
| Partial word match | Medium |
| Fuzzy spelling match | Lower |

The ranking should be tuned against the actual dataset rather than using arbitrary thresholds without testing.

For implementation, I would consider **Fuse.js combined with custom normalization and ranking logic**. Since we only have 600 companies, client-side search should be entirely practical.

### Interactive fuzzy search demonstration

You can try this small demonstration to understand the concept.

{@body const records=[{name:"Bluepeak Infra India Limited",old:"",state:"Rajasthan",status:"Active",cin:"U26441RJ1988PLC100137"},{name:"Quillon Agro India Private Limited",old:"Everline Foods Pvt Ltd",state:"West Bengal",status:"Active",cin:"U91543WB1991PTC100411"},{name:"Manthan Logistics Private Limited",old:"Harbourly Electricals Private Limited",state:"Telangana",status:"Active",cin:"U16488TG1997PTC100685"},{name:"Sahyadriya Healthcare Private Limited",old:"",state:"Rajasthan",status:"Amalgamated",cin:"U17981RJ2009PTC100822"},{name:"Sahyadriya Logistics India Private Limited",old:"",state:"Telangana",status:"Strike Off",cin:"U20696TG2013PTC100959"},{name:"Chandika Textiles Private Limited",old:"",state:"Uttar Pradesh",status:"Strike Off",cin:"U63241UP2023PTC100000"}]}
{@body const [q,setQ]=DIL.useState("Bluepek")}
{@body const [st,setSt]=DIL.useState("All")}
{@body const [status,setStatus]=DIL.useState("All")}
{@body const norm=s=>s.toLowerCase().replace(/\bpvt\b/g,"private").replace(/\bltd\b/g,"limited").replace(/[^a-z0-9 ]/g,"").trim().replace(/\s+/g," ")}
{@body const dist=(a,b)=>{let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let t=[i];for(let j=1;j<=b.length;j++)t[j]=Math.min(t[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=t}return r[b.length]}}
{@body const score=(s,x)=>{if(!s)return 0;const a=norm(s),b=norm(x);if(a===b)return 100;if(a.includes(b))return 90;const tokens=b.split(" ");if(tokens.every(t=>a.includes(t)))return 85;return Math.min(...tokens.map(t=>Math.max(...a.split(" ").map(w=>1-dist(w,t)/Math.max(w.length,t.length)))))*80}}
{@body const results=records.map(r=>{const scores=[score(r.name,q),score(r.old,q),norm(r.cin).includes(norm(q))?100:0];const max=Math.max(...scores);return {...r,s:max,reason:scores[2]===max?"Company number match":scores[1]===max?"Former name match":max>=85?"Company name match":"Possible spelling match"}}).filter(r=>norm(q).length>0&&r.s>=55&&(st==="All"||r.state===st)&&(status==="All"||r.status===status)).sort((a,b)=>b.s-a.s)}
<card gap={3}>
  <row align="center">
    <icon name="scan-search" color="secondary" size="xl"/>
    <title size="lg">Search playground</title>
    <spacer/>
    <caption>6 sample records</caption>
  </row>
  <input value={q} onChange={setQ} placeholder="Search a company..." />
  <row wrap="wrap">
    {#each ["Bluepek","Everline Foods","Sahyadriya","100411"] as x}
      <button size="sm" variant="outline" color="secondary" onClick={()=>setQ(x)}>{x}</button>
    {/each}
  </row>
  <grid columns={2}>
    <grid-item>
      <label>State</label>
      <select value={st} onChange={setSt} options={["All","Rajasthan","West Bengal","Telangana","Uttar Pradesh"].map(v=>({label:v,value:v}))}/>
    </grid-item>
    <grid-item>
      <label>Status</label>
      <select value={status} onChange={setStatus} options={["All","Active","Amalgamated","Strike Off"].map(v=>({label:v,value:v}))}/>
    </grid-item>
  </grid>
  <divider/>
  {#if !norm(q)}
    <box align="center" padding={4}>
      <icon name="search" size="3xl" color="secondary"/>
      **Find your first company**
      <caption>Enter a name or company number to begin.</caption>
    </box>
  {:else if results.length===0}
    <box align="center" padding={4} gap={2}>
      <icon name="search-x" size="3xl" color="secondary"/>
      **No matching companies**
      <caption>Try a shorter name, check the spelling or clear your filters.</caption>
      <button variant="outline" size="sm" onClick={()=>{setSt("All");setStatus("All")}}>Clear filters</button>
    </box>
  {:else}
    <caption>{results.length} matching {results.length===1?"company":"companies"}</caption>
    {#each results as r}
      <box border radius="lg" padding={3} gap={2}>
        <row align="start">
          <icon name="building-2" color="secondary" size="xl"/>
          <col flex={1} gap={1}>
            **{r.name}**
            <caption>{r.cin}</caption>
          </col>
          <icon name="chevron-right" color="secondary"/>
        </row>
        <row>
          <text size="sm">{r.state}</text>
          <spacer/>
          <text size="sm" color={r.status==="Active"?"success":"secondary"}>{r.status}</text>
        </row>
        {#if r.old}
          <caption>Formerly: {r.old}</caption>
        {/if}
        <text color="success" size="xs"><icon name="check-circle" size="xs" inline/> {r.reason}</text>
      </box>
    {/each}
  {/if}
</card>

This is a simplified interactive demonstration using six actual records from your CSV. The production search engine would cover all 600 records and undergo more extensive testing.

# 7. Unique features I would propose

These are features that go beyond the minimum requirements while still solving relevant user problems.

<box gap={4}>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="scan-search" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **01. Explainable search**

      Every result explains why it was returned: exact name match, former name match, partial registration number or possible spelling correction.

      <caption>Priority: Essential</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="columns-2" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **02. Company comparison**

      Select two or three similar companies and compare their state, status, incorporation date, capital and company number side by side.

      <caption>Priority: High · Major differentiating feature</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="history" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **03. Company identity history**

      Visually connect the former registered name to the current registered name.

      <caption>Priority: High</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="bookmark" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **04. Research shortlist**

      Allow users to save companies locally without requiring an account or login.

      <caption>Priority: Medium</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="brain" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **05. Natural language search**

      Understand queries such as "Active logistics companies in Rajasthan" and automatically apply relevant search terms and filters.

      <caption>Priority: High · Intelligent search enhancement</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="share-2" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **06. Shareable search and company links**

      Allow a CA to share a specific company or filtered search with a colleague.

      <caption>Priority: Medium</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="command" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **07. Keyboard-first experience**

      Ctrl + K to search, arrow keys to navigate, Enter to select and Escape to close.

      <caption>Priority: Medium · Professional UX enhancement</caption>
    </col>
  </row>
  <divider/>
  <row align="start">
    <box border radius="lg" size="48px" align="center" justify="center">
      <icon name="wifi-off" size="2xl"/>
    </box>
    <col flex={1} gap={1}>
      **08. Offline company discovery**

      Search all 600 companies without an internet connection after the application has been cached.

      <caption>Priority: High · Genuine PWA functionality</caption>
    </col>
  </row>
</box>

## 7.1 Company comparison — my favourite additional feature

FileSure specifically mentions that users should be able to distinguish similar companies.

Why not turn that requirement into a dedicated feature?

<card gap={3}>
  <row align="center">
    <title size="lg">Compare companies</title>
    <spacer/>
    <icon name="columns-2" color="secondary"/>
  </row>
  <caption>2 companies selected · Sahyadriya</caption>
  <table>
    <table-row>
      <table-cell width="25%"/>
      <table-cell>
        <icon name="building-2" size="xl" color="secondary"/>

        **Sahyadriya Healthcare**
      </table-cell>
      <table-cell>
        <icon name="building-2" size="xl" color="secondary"/>

        **Sahyadriya Logistics India**
      </table-cell>
    </table-row>
    {#each [["State","Rajasthan","Telangana"],["Status","Amalgamated","Strike Off"],["Incorporated","28 Apr 2009","3 Apr 2013"],["Paid-up capital","₹3.40 Cr","₹4.15 Cr"],["Number ending","100822","100959"]] as r}
      <table-row>
        <table-cell><caption>{r[0]}</caption></table-cell>
        <table-cell><text size="sm">{r[1]}</text></table-cell>
        <table-cell><text size="sm">{r[2]}</text></table-cell>
      </table-row>
    {/each}
  </table>
  <caption>Illustration using actual records from your CSV. Full legal names and company numbers would be available in the implemented comparison view.</caption>
</card>

This feature directly addresses their problem statement. It is not innovation merely for the sake of adding features.

# 8. Should we integrate an AI assistant?

**Yes, but I would approach it differently from a conventional chatbot.**

A generic chatbot at the bottom-right corner saying "Hello, how can I help you today?" is unlikely to impress the judges by itself.

Instead, I would introduce a feature called **Discover Assist**.

<box border radius="xl" padding={3} gap={3}>
  <row align="center">
    <box size="36px" background="#123D36" radius="md" align="center" justify="center">
      <icon name="sparkles" color="#FFFFFF" size="lg"/>
    </box>
    <col gap={0}>
      **Discover Assist**
      <caption>Natural language company discovery</caption>
    </col>
  </row>
  <box background="surface-secondary" radius="lg" padding={3}>
    Find active logistics companies in Telangana incorporated before 2000.
  </box>
  <text size="sm">I've interpreted your search using the following criteria:</text>
  <row wrap="wrap">
    <box border radius="full" padding={2}><text size="xs">Name: Logistics</text></box>
    <box border radius="full" padding={2}><text size="xs">Telangana</text></box>
    <box border radius="full" padding={2}><text size="xs">Active</text></box>
    <box border radius="full" padding={2}><text size="xs">Before 2000</text></box>
  </row>
  <divider/>
  <row>
    <icon name="building-2" color="secondary" size="xl"/>
    <col flex={1} gap={1}>
      **Manthan Logistics Private Limited**
      <caption>Telangana · Active · Incorporated 1997</caption>
    </col>
  </row>
  <caption>Example of a matching record, not a complete search result.</caption>
</box>

### What Discover Assist could do

- Convert natural language into structured search filters.
- Suggest alternative queries when nothing matches.
- Explain why two companies are different.
- Search through current and historical names.
- Summarize available company information.

### Do we actually need an LLM API?

Not necessarily.

| Approach | Advantages | Limitations |
|---|---|---|
| Rule-based query parser | Free, fast, offline, predictable | Limited language flexibility |
| External LLM API | Flexible natural language understanding | Cost, latency, internet dependency |
| Hybrid approach | Reliable core search with optional AI enhancement | More implementation effort |

I recommend starting with a rule-based intelligent query parser.

If we integrate a genuine LLM later, it should translate user requests into structured search criteria, while our deterministic search engine retrieves the actual company records.

The AI should never invent company information, legal conclusions or financial risk assessments.

Also, we should not market a rule-based parser as a genuine generative AI assistant.

# 9. Should we integrate a 3D model?

Yes, potentially — but only in a controlled and meaningful way.

I would avoid a rotating globe, random 3D cubes or a massive animated building that consumes half the screen.

My idea is a **Company Identity Constellation**.

<card gap={2}>
  <AppBlock title="Company Identity Constellation — interactive design concept" app_block_id="company-identity-constellation">
    <div style="background:#0d2521;border-radius:12px;overflow:hidden;position:relative">
    <canvas id="constellation" style="width:100%;height:320px;display:block;touch-action:pan-y"></canvas>
    <div style="position:absolute;top:16px;left:16px;color:#b5d8ca;font:11px system-ui;letter-spacing:2px">IDENTITY NETWORK</div>
    <div style="position:absolute;bottom:15px;left:0;right:0;text-align:center;color:#a7c6ba;font:11px system-ui">Drag to rotate the conceptual identity network</div>
    </div>
    <script>
    const canvas=document.getElementById('constellation'),ctx=canvas.getContext('2d');
    let angle=.35,tilt=.15,drag=false,lastX=0,lastY=0;
    const nodes=[{x:0,y:0,z:0,t:'Company',r:24},{x:-125,y:-52,z:10,t:'Current name',r:7},{x:115,y:-62,z:30,t:'Former name',r:7},{x:-90,y:92,z:55,t:'Company number',r:7},{x:100,y:90,z:-50,t:'State',r:7},{x:0,y:-110,z:-65,t:'Status',r:7},{x:10,y:85,z:100,t:'Capital',r:7}];
    function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==w*dpr||canvas.height!==h*dpr){canvas.width=w*dpr;canvas.height=h*dpr;}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const s=Math.min(w/420,1.1);
    function project(n){let x=n.x*Math.cos(angle)+n.z*Math.sin(angle),z=-n.x*Math.sin(angle)+n.z*Math.cos(angle);let y=n.y*Math.cos(tilt)-z*Math.sin(tilt);z=n.y*Math.sin(tilt)+z*Math.cos(tilt);let p=450/(450+z);return {x:w/2+x*p*s,y:h/2+y*p*s,p};}
    let pts=nodes.map(project);
    ctx.strokeStyle='#31584c';ctx.lineWidth=.8;
    for(let k=0;k<3;k++){ctx.beginPath();for(let i=0;i<=100;i++){let a=i*Math.PI*2/100;let p=project({x:135*Math.cos(a),y:135*Math.sin(a)*Math.sin(k*Math.PI/3),z:135*Math.sin(a)*Math.cos(k*Math.PI/3)});i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.stroke();}
    for(let i=1;i<pts.length;i++){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);ctx.lineTo(pts[i].x,pts[i].y);ctx.stroke();}
    pts.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,nodes[i].r*p.p*s,0,Math.PI*2);ctx.fillStyle=i===0?'#76d4b1':'#a0cfba';ctx.shadowColor='#60d4ad';ctx.shadowBlur=i===0?20:8;ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#e3f2eb';ctx.font=(i===0?'600 12px':'11px')+' system-ui';ctx.textAlign='center';ctx.fillText(nodes[i].t,p.x,p.y+(i===0?43:23)*s);});
    }
    canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;angle+=(e.clientX-lastX)*.012;tilt+=(e.clientY-lastY)*.008;lastX=e.clientX;lastY=e.clientY;draw();});
    canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
    new ResizeObserver(draw).observe(canvas);draw();
    </script>
  </AppBlock>
  <caption>Interactive conceptual visualization. Connections represent attributes of one company, not ownership or business relationships.</caption>
</card>

The central node represents a company identity, while surrounding nodes represent its attributes.

This could be integrated as a small, elegant hero illustration or an optional identity visualization.

### My conditions for using 3D

It must not delay search, interfere with mobile usability, consume excessive battery or make the website look like a gaming platform.

We could use Three.js or React Three Fiber, with a lightweight static SVG fallback for mobile and low-performance devices.

I would treat this as a **bonus design feature**, not a core requirement.

# 10. Handling edge cases professionally

FileSure has explicitly mentioned this in the judging criteria. Many applicants will focus on the successful search state and overlook these situations.

<grid columns={2} gap={3}>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <box align="center" padding={2}>
        <icon name="search" size="3xl" color="secondary"/>
      </box>
      **Empty search**

      <text size="sm">Find your first company.</text>
      <caption>Try a registered name, former name or company number.</caption>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <box align="center" padding={2}>
        <icon name="search-x" size="3xl" color="secondary"/>
      </box>
      **No results**

      <text size="sm">We couldn't find a match.</text>
      <caption>Try a shorter name or check the spelling.</caption>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <box align="center" padding={2}>
        <icon name="spell-check" size="3xl" color="secondary"/>
      </box>
      **Spelling mistake**

      <text size="sm">Did you mean Bluepeak?</text>
      <caption>Showing possible matches for your search.</caption>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <box align="center" padding={2}>
        <icon name="list-filter" size="3xl" color="secondary"/>
      </box>
      **Conflicting filters**

      <text size="sm">No companies match these filters.</text>
      <caption>Clear a filter to broaden your search.</caption>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <box align="center" padding={2}>
        <icon name="text-cursor-input" size="3xl" color="secondary"/>
      </box>
      **Very long input**

      <text size="sm">Try a shorter search.</text>
      <caption>Preserve the input and prevent layout overflow or freezing.</caption>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <box align="center" padding={2}>
        <icon name="wifi-off" size="3xl" color="secondary"/>
      </box>
      **Offline mode**

      <text size="sm">You're currently offline.</text>
      <caption>Continue searching your cached company directory.</caption>
    </box>
  </grid-item>
</grid>

We should also test special characters, whitespace-only queries, pasted company numbers, missing historical names, multiple similar companies and keyboard navigation.

# 11. Mobile-first responsive design

I don't want the mobile version to simply be a compressed desktop website.

<grid columns={2} gap={3}>
  <grid-item>
    <box border radius="2xl" padding={2} background="#192420" theme="light">
      <box background="#F7F8F5" radius="xl" clip gap={0}>
        <row padding={2} background="#FFFFFF" align="center">
          <icon name="scan-search" color="#123D36"/>
          <text size="sm" weight="semibold">Discover</text>
          <spacer/>
          <icon name="menu" size="sm"/>
        </row>
        <box padding={3} gap={3}>
          <svg viewBox="0 0 160 105" width="100%">
            {#each [15,26,37,48] as r}
              <ellipse cx="80" cy="50" rx={r+10} ry={r/2} transform={`rotate(${r*3} 80 50)`} fill="none" stroke="#9CB9A8"/>
            {/each}
            <circle cx="80" cy="50" r="15" fill="#123D36"/>
            <circle cx="77" cy="47" r="6" stroke="white" strokeWidth="2" fill="none"/>
            <path d="M81 52 l6 6" stroke="white" strokeWidth="2"/>
          </svg>
          <title size="xl" color="#123D36">Find the right company.</title>
          <caption>Search India's demo company directory.</caption>
          <row border radius="md" background="#FFFFFF" padding={2}>
            <icon name="search" size="sm"/>
            <text size="xs" color="secondary">Company name...</text>
          </row>
          <box background="#123D36" padding={2} radius="md" align="center">
            <text color="#FFFFFF" size="sm">Search companies</text>
          </box>
          <caption>Popular example searches</caption>
          <text size="xs" color="#247A63">Bluepeak · Manthan</text>
          <divider/>
          <title size="xl" color="#123D36">600</title>
          <caption>Companies to discover</caption>
        </box>
        <row justify="evenly" padding={2} background="#FFFFFF">
          <col align="center" gap={1}><icon name="search" color="#247A63"/><text size="xs">Search</text></col>
          <col align="center" gap={1}><icon name="bookmark"/><text size="xs">Saved</text></col>
          <col align="center" gap={1}><icon name="history"/><text size="xs">Recent</text></col>
        </row>
      </box>
    </box>
    <caption textAlign="center">Mobile landing screen</caption>
  </grid-item>
  <grid-item>
    <box border radius="2xl" padding={2} background="#192420" theme="light">
      <box background="#F7F8F5" radius="xl" clip gap={0}>
        <row padding={2} background="#FFFFFF" align="center">
          <icon name="arrow-left" size="sm"/>
          <text weight="medium" size="sm">Search</text>
          <spacer/>
          <icon name="menu" size="sm"/>
        </row>
        <box padding={2} gap={2}>
          <row background="#FFFFFF" border radius="md" padding={2}>
            <icon name="search" size="sm"/>
            <text size="xs">Sahyadriya</text>
          </row>
          <row>
            <box border radius="md" padding={2}>
              <row><icon name="sliders-horizontal" size="xs"/><text size="xs">Filters</text></row>
            </box>
            <spacer/>
            <text size="xs" color="secondary">Relevance</text>
          </row>
          {#each [{n:"Sahyadriya Healthcare Private Limited",s:"Rajasthan",st:"Amalgamated",c:"₹3.40 Cr"},{n:"Sahyadriya Logistics India Private Limited",s:"Telangana",st:"Strike Off",c:"₹4.15 Cr"}] as r}
            <box border background="#FFFFFF" radius="md" padding={2} gap={2}>
              <icon name="building-2" color="#247A63"/>
              <text size="sm" weight="medium" color="#123D36">{r.n}</text>
              <caption>{r.s}</caption>
              <text size="xs" color="#59665f">{r.st}</text>
              <divider/>
              <row>
                <text size="xs">{r.c}</text>
                <spacer/>
                <icon name="bookmark" size="xs"/>
              </row>
            </box>
          {/each}
          <box background="#123D36" radius="md" padding={2} align="center">
            <text color="#FFFFFF" size="xs">Compare selected</text>
          </box>
        </box>
        <row justify="evenly" padding={2} background="#FFFFFF">
          <col align="center" gap={1}><icon name="search" color="#247A63"/><text size="xs">Search</text></col>
          <col align="center" gap={1}><icon name="bookmark"/><text size="xs">Saved</text></col>
          <col align="center" gap={1}><icon name="history"/><text size="xs">Recent</text></col>
        </row>
      </box>
    </box>
    <caption textAlign="center">Mobile search results</caption>
  </grid-item>
</grid>

| Desktop | Mobile |
|---|---|
| Inline filters | Filter bottom sheet |
| Company detail side panel | Full-screen company details |
| Keyboard shortcuts | Touch-friendly controls |
| Side-by-side comparison | Scrollable comparison |
| Header navigation | Bottom navigation |
| Optional 3D illustration | Lightweight static illustration |

# 12. Making it a genuine Progressive Web App

A PWA is not just a responsive website. It is a web application that can offer certain native-app-like capabilities.

Our application should include the following:

| PWA feature | Proposed functionality |
|---|---|
| Installability | Add FileSure Discover to the home screen on supported browsers |
| App manifest | Application name, icons, theme and display mode |
| Service worker | Cache application assets and company dataset |
| Offline functionality | Search all 600 cached records |
| Standalone mode | Open like an installed application |
| Local storage | Preserve bookmarks, preferences and recent searches |
| Update management | Notify users when a new application version is available |
| HTTPS | Secure deployment |

<box border radius="xl" padding={3} gap={3}>
  <row align="center">
    <box size="56px" radius="xl" background="#123D36" align="center" justify="center">
      <icon name="scan-search" color="#FFFFFF" size="3xl"/>
    </box>
    <col flex={1} gap={1}>
      **FileSure Discover**
      <caption>Company search, wherever you work.</caption>
    </col>
  </row>
  <divider/>
  <row>
    <icon name="check-circle" color="success"/>
    <text size="sm">Works offline after initial caching</text>
  </row>
  <row>
    <icon name="check-circle" color="success"/>
    <text size="sm">No account required</text>
  </row>
  <row>
    <icon name="check-circle" color="success"/>
    <text size="sm">Quick access from your home screen</text>
  </row>
  <box background="#123D36" radius="md" padding={3} align="center">
    <row>
      <icon name="download" color="#FFFFFF" size="sm"/>
      <text color="#FFFFFF" weight="medium">Install Discover</text>
    </row>
  </box>
</box>
<caption>Proposed installation prompt design. Actual installation behaviour depends on browser support.</caption>

We do not need push notifications, authentication or background synchronization for this particular assignment.

# 13. Recommended technology stack

Considering your previous experience with React, Vite, Tailwind, Python and FastAPI, I would recommend the following stack.

| Component | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS + custom design tokens |
| Search engine | Fuse.js + custom ranking |
| CSV processing | Papa Parse or build-time JSON conversion |
| Animations | Motion |
| Icons | Lucide React |
| PWA | vite-plugin-pwa + Workbox |
| Local persistence | LocalStorage |
| 3D visualization | React Three Fiber (optional) |
| Testing | Vitest + Playwright |
| Deployment | Vercel or Netlify |
| Version control | GitHub |

### Do we need a backend or database?

**No, not for the core application.**

The dataset contains only 600 records. We can convert the CSV into JSON during the build process, cache the dataset and perform all searches locally.

<box border radius="xl" padding={3}>
  <svg viewBox="0 0 340 300" width="100%">
    <rect x="95" y="5" width="150" height="44" rx="8" fill="#123D36"/>
    <text x="170" y="23" textAnchor="middle" fontSize="12" fontWeight="600" fill="white">User Interface</text>
    <text x="170" y="37" textAnchor="middle" fontSize="10" fill="#CDE2D8">React + TypeScript</text>
    <path d="M170 49 V72" stroke="#78968A" strokeWidth="1.5"/>
    <rect x="65" y="72" width="210" height="45" rx="8" fill="#E9F1EB" stroke="#91ADA0"/>
    <text x="170" y="90" textAnchor="middle" fontSize="12" fontWeight="600" fill="#123D36">Client-side Search Engine</text>
    <text x="170" y="105" textAnchor="middle" fontSize="10" fill="#52665B">Fuse.js + ranking + filters</text>
    <path d="M170 117 V135 H84 V151 M170 135 H256 V151" fill="none" stroke="#78968A" strokeWidth="1.5"/>
    <rect x="8" y="151" width="152" height="54" rx="8" fill="#E9F1EB" stroke="#91ADA0"/>
    <text x="84" y="172" textAnchor="middle" fontSize="11" fontWeight="600" fill="#123D36">Company Dataset</text>
    <text x="84" y="188" textAnchor="middle" fontSize="10" fill="#52665B">600 JSON records</text>
    <rect x="180" y="151" width="152" height="54" rx="8" fill="#E9F1EB" stroke="#91ADA0"/>
    <text x="256" y="172" textAnchor="middle" fontSize="11" fontWeight="600" fill="#123D36">Local Storage</text>
    <text x="256" y="188" textAnchor="middle" fontSize="10" fill="#52665B">Bookmarks &amp; history</text>
    <path d="M84 205 V222 H256 V205 M170 222 V240" fill="none" stroke="#78968A" strokeWidth="1.5"/>
    <rect x="60" y="240" width="220" height="48" rx="8" fill="#123D36"/>
    <text x="170" y="260" textAnchor="middle" fontSize="12" fontWeight="600" fill="white">PWA Service Worker</text>
    <text x="170" y="276" textAnchor="middle" fontSize="10" fill="#CDE2D8">Offline cache &amp; asset delivery</text>
  </svg>
</box>

This architecture provides several advantages: fast searches, free static hosting, no database credentials, offline support and fewer deployment failures.

If we add an external AI API later, we would need a secure server-side endpoint to protect its API key.

# 14. How we should prioritize the features

We should not blindly implement every feature just because AI can generate the code.

| Feature | Relevance to task | Priority |
|---|---|---|
| Fuzzy company search | Very high | P0 |
| Former name search | Very high | P0 |
| Company number search | Very high | P0 |
| State and status filters | Very high | P0 |
| Responsive UI | Very high | P0 |
| Empty and error states | Very high | P0 |
| Explainable matches | Very high | P1 |
| Company identity panel | High | P1 |
| Company comparison | Very high | P1 |
| Offline PWA support | High | P1 |
| Natural language search | High | P1 |
| Bookmarks and recent searches | Medium | P2 |
| Shareable links | Medium | P2 |
| Dark mode | Medium | P2 |
| 3D identity constellation | Low–medium | P3 |
| External LLM assistant | Medium | P3 |

P0 represents mandatory functionality. P1 represents our competitive differentiators. P2 represents professional polish. P3 represents optional experimentation.

# 15. What I would not include

Even though these features might look impressive, I would deliberately avoid:

- Login and registration systems.
- Admin dashboards.
- Financial analytics dashboards.
- Company risk prediction without supporting data.
- Unnecessary graphs and charts.
- Payment systems.
- Generic AI chatbots.
- Large animated backgrounds.
- Artificial company verification badges.
- Fabricated company ownership or director information.

Adding irrelevant functionality can communicate that we have not understood the actual problem statement.

# 16. Development roadmap

<box gap={3}>
  {#each [{n:"01",t:"Research & discovery",d:"Study FileSure branding, target users, dataset and search behaviour."},{n:"02",t:"Product specification",d:"Finalize features, information architecture and user journeys."},{n:"03",t:"UI/UX design",d:"Design desktop, mobile, search results, details and edge cases."},{n:"04",t:"Core implementation",d:"Build data processing, fuzzy search, ranking and filtering."},{n:"05",t:"Competitive differentiators",d:"Implement explainable search, comparison and intelligent query parsing."},{n:"06",t:"PWA implementation",d:"Configure manifest, offline cache, installability and local persistence."},{n:"07",t:"Testing & optimization",d:"Test search accuracy, mobile usability, accessibility and performance."},{n:"08",t:"Deployment & submission",d:"Publish the application, prepare README and document design decisions."}] as p}
    <row align="start" gap={3}>
      <box size="38px" radius="lg" background="surface-secondary" align="center" justify="center">
        <text weight="semibold">{p.n}</text>
      </box>
      <col flex={1} gap={1}>
        **{p.t}**
        <text color="secondary" size="sm">{p.d}</text>
      </col>
    </row>
  {/each}
</box>

Before submission, I would aim for a Lighthouse performance and accessibility score of 95+ where practical, verify the application on real mobile screen sizes, and test search accuracy with a curated set of typo, former-name and company-number queries.

These are development targets, not measured results yet.

# 17. My final proposed product

<card gap={3}>
  <row align="center">
    <box size="52px" background="#123D36" radius="lg" align="center" justify="center">
      <icon name="scan-search" color="#FFFFFF" size="3xl"/>
    </box>
    <col gap={0}>
      <title size="xl">FileSure Discover</title>
      <caption>Intelligent Company Discovery PWA</caption>
    </col>
  </row>
  <divider/>
  <grid columns={2} gap={3}>
    {#each [["search","Hybrid fuzzy search"],["scan-search","Explainable results"],["columns-2","Company comparison"],["history","Identity history"],["sparkles","Natural language search"],["wifi-off","Offline discovery"],["bookmark","Research shortlist"],["smartphone","Installable PWA"],["orbit","Optional 3D identity"],["share-2","Shareable results"],["moon","Adaptive theme"],["command","Keyboard navigation"]] as f}
      <grid-item>
        <row align="center">
          <icon name={f[0]} color="secondary" size="lg"/>
          <text size="sm">{f[1]}</text>
        </row>
      </grid-item>
    {/each}
  </grid>
</card>

My aim would be to make the judges feel that we have not merely completed a coding assignment, but have understood their business problem and developed a product that could realistically fit into their existing platform.

One advantage you have is your experience building GreenIntel and the Brahmaputra Board productivity platform. You already have exposure to building feature-rich applications. This time, however, I would emphasize **depth, refinement and usability over the number of features**.

The branding, design palette, optional AI integration and 3D concept are my preliminary proposals. I have inspected your dataset, but I have not yet researched FileSure's live website or verified its existing design system. We should do that before finalizing the design.

**For now, I don't want to start coding.** I want to hear your ideas first — particularly regarding the design, AI assistant, 3D integration and any additional features you have in mind. Then we can discuss each idea, evaluate its relevance, and prepare our final approved product specification before implementation.

---

## You

Now i am giving you my suggestion&#x20;

1. &#x20;make the PWA more and more animated and professional&#x20;
2. &#x20;Not using this theme i am giving you the theme plattet ( [https://coolors.co/palette/ffedd8-f3d5b5-e7bc91-d4a276-bc8a5f-a47148-8b5e34-6f4518-603808-583101](https://coolors.co/palette/ffedd8-f3d5b5-e7bc91-d4a276-bc8a5f-a47148-8b5e34-6f4518-603808-583101) )&#x20;
3. 3D model should be more attractive as well as PWA also more attractive&#x20;
4. make the PWA blurry like if user open any tab in the website then the background will be blur&#x20;
5. I want my PWA like some animation is always moving at the background wallpaper of the site not just general solid color&#x20;

Now these all are my requirements now please give me the view of how my site will look like after implementing all of these

---

## ChatGPT

> **Thinking (summary)**
>
> Searched the web

> 🖼️ DALL-E generation metadata (2.0 MB)

> 🖼️ DALL-E generation metadata (1.9 MB)

Ayush, your suggestions change the visual direction quite significantly — from a minimal corporate search engine to a **premium, immersive and animated company intelligence platform**.

I would combine your warm brown colour palette with cinematic 3D elements, frosted-glass surfaces, animated backgrounds and smooth transitions. The objective is to make the application feel like a professionally designed digital product rather than a conventional AI-generated dashboard.

I would call this design direction **Cinematic Corporate Intelligence**.

## Proposed colour system

I will use your exact [Coolors palette](https://coolors.co/palette/ffedd8-f3d5b5-e7bc91-d4a276-bc8a5f-a47148-8b5e34-6f4518-603808-583101).

<box border radius="xl" padding={3} gap={3}>
  <row gap={0}>
    {#each ["#FFEDD8","#F3D5B5","#E7BC91","#D4A276","#BC8A5F","#A47148","#8B5E34","#6F4518","#603808","#583101"] as c,i}
      <box flex={1} background={c} height="95px" radius={i===0?"8px 0 0 8px":i===9?"0 8px 8px 0":"0"}/>
    {/each}
  </row>
  <grid columns={5} gap={2}>
    {#each ["#FFEDD8","#F3D5B5","#E7BC91","#D4A276","#BC8A5F","#A47148","#8B5E34","#6F4518","#603808","#583101"] as c}
      <grid-item>
        <row align="center" gap={1}>
          <box background={c} size="12px" radius="sm"/>
          <text size="xs">{c}</text>
        </row>
      </grid-item>
    {/each}
  </grid>
</box>

The palette is extracted directly from the hexadecimal values in your link, as the Coolors page itself was inaccessible.

## Animation specifications

| Component | Proposed animation |
|---|---|
| Background wallpaper | Continuously flowing silk-like waves |
| 3D magnifying glass | Slow floating and rotation |
| 3D company documents | Floating layers with depth |
| Background particles | Subtle golden particles |
| Cursor movement | Interactive parallax effect |
| Navigation | Smooth sliding active-tab indicator |
| Search bar | Animated focus border |
| Search results | Staggered entrance animation |
| Company cards | Subtle 3D hover tilt |
| Company details | Smooth opening with background blur |
| AI assistant | Animated glowing orb |
| Page transitions | Cinematic fade and slide |
| Buttons | Ripple and magnetic hover effects |
| Loading state | Animated bronze skeleton loader |

## Background blur behaviour

Whenever the user opens a company profile, comparison window, filter modal or AI assistant:

- Background blur of approximately 12–18 px.
- A subtle darkened overlay.
- Foreground panel enters with a spring animation.
- Background animations slow down.
- Closing the panel smoothly restores the original interface.

For ordinary navigation between pages, I would use a temporary blur transition rather than permanently blurring the content.

## Recommended animation technology

| Technology | Purpose |
|---|---|
| GSAP | Cinematic animations and transitions |
| Three.js | Interactive 3D models |
| React Three Fiber | React-based 3D integration |
| Motion | Component and layout animations |
| WebGL shaders | Animated background wallpaper |
| CSS backdrop-filter | Frosted glass and background blur |
| Lenis | Smooth scrolling where appropriate |

## One important design consideration

I support your idea of making the application highly animated. However, I would use **maximum visual richness on the landing page and controlled animation on the search results page**.

CAs and lawyers should be able to concentrate on company information without visual distractions. We should also provide reduced-motion support and lightweight mobile fallbacks.

The generated concepts above are visual mockups, not a functioning PWA. Their sample company details are illustrative, and the animations would need to be implemented and tested separately.

The final product should feel premium, cinematic and distinctive while remaining fast, readable and professionally useful.

---

## You

not use this too much golden color , use only till the plate E7BC91

---

## ChatGPT

> 🖼️ DALL-E generation metadata (1.8 MB)

Understood, Ayush. We will move away from the metallic gold and bronze appearance and use only the first three colours from your palette.

<row gap={3}>
  {#each [{c:"#FFEDD8",n:"Soft cream"},{c:"#F3D5B5",n:"Warm beige"},{c:"#E7BC91",n:"Muted peach"}] as p}
    <col flex={1} gap={1}>
      <box background={p.c} height="100px" radius="lg" border/>
      **{p.c}**
      <caption>{p.n}</caption>
    </col>
  {/each}
</row>

The new design direction will be **Soft Minimalist Glassmorphism** — premium, calming, modern and animated, without looking excessively luxurious or metallic. Dark neutral text will maintain readability.

For the actual implementation, I would also make these adjustments:

| Element | Updated design |
|---|---|
| Background | Soft animated cream and beige waves |
| 3D model | Matte peach and frosted glass instead of metallic gold |
| Navigation | Translucent floating glass navbar |
| Buttons | Muted peach with dark text |
| Search cards | Semi-transparent cream surfaces |
| Pop-up windows | Frosted glass with background blur |
| Typography | Dark charcoal for readability |
| Particles | Soft white and pastel peach |
| Shadows | Diffused, natural and lightweight |
| Animations | Smooth, continuous and elegant |

The generated mockup still contains some darker bronze accents. In the actual implementation, I would remove those and strictly limit the decorative colour palette to your three approved shades.

All the previously discussed functionality, 3D interactions, animated wallpaper and PWA capabilities will remain unchanged.

---

## You

if we use this [https://coolors.co/palette/edf2fb-e2eafc-d7e3fc-ccdbfd-c1d3fe-b6ccfe-abc4ff](https://coolors.co/palette/edf2fb-e2eafc-d7e3fc-ccdbfd-c1d3fe-b6ccfe-abc4ff)

---

## ChatGPT

> **Thinking (summary)**
>
> Searched the web

> 🖼️ DALL-E generation metadata (1.7 MB)

Ayush, I think this pastel blue palette is an even better fit for FileSure Discover. It feels more technological, trustworthy and professional than the previous cream-and-brown theme.

<box border radius="xl" padding={3} gap={3}>
  <row gap={0}>
    {#each ["#EDF2FB","#E2EAFC","#D7E3FC","#CCDBFD","#C1D3FE","#B6CCFE","#ABC4FF"] as c,i}
      <box flex={1} background={c} height="110px" radius={i===0?"8px 0 0 8px":i===6?"0 8px 8px 0":"0"}/>
    {/each}
  </row>
  <grid columns={4} gap={2}>
    {#each ["#EDF2FB","#E2EAFC","#D7E3FC","#CCDBFD","#C1D3FE","#B6CCFE","#ABC4FF"] as c}
      <grid-item>
        <row align="center" gap={1}>
          <box background={c} size="14px" radius="sm"/>
          <text size="xs">{c}</text>
        </row>
      </grid-item>
    {/each}
  </grid>
</box>

I would call this design direction **Aurora Glass — Futuristic Corporate Intelligence**.

I would retain all your animation, background blur and interactive 3D requirements, but replace the warm metallic aesthetic with icy-blue frosted glass, translucent floating objects and continuously flowing aurora waves.

## Updated visual concept

## How I would utilize this palette

| UI component | Colour |
|---|---|
| Main background | `#EDF2FB` |
| Animated wallpaper | `#E2EAFC` + `#CCDBFD` |
| Frosted-glass navbar | `#E2EAFC` with transparency |
| Company cards | `#EDF2FB` |
| Hover effects | `#D7E3FC` |
| Selected tabs | `#C1D3FE` |
| Primary buttons | `#ABC4FF` |
| 3D model | `#B6CCFE` + transparent glass |
| Floating particles | `#EDF2FB` |
| Typography | Dark navy for contrast |

## Animation experience

I would introduce five signature visual effects:

- **Aurora wallpaper:** Continuously moving pastel-blue waves with smooth gradient transitions.
- **3D glass model:** A floating magnifying glass, company documents and miniature buildings that respond to cursor movement.
- **Liquid glass interface:** Translucent navigation, search bars and interactive panels.
- **Cinematic focus mode:** Background becomes blurred whenever a company profile, comparison panel or AI assistant opens.
- **AI intelligence orb:** A floating, softly animated blue sphere that expands into the assistant interface.

## Comparison of all three themes

| Parameter | Golden brown | Pastel beige | Pastel blue |
|---|---:|---:|---:|
| Professional appearance | 7.5/10 | 8.5/10 | 9.5/10 |
| Technological feel | 7/10 | 7.5/10 | 9.5/10 |
| Glassmorphism compatibility | 8/10 | 9/10 | 9.5/10 |
| 3D visual compatibility | 9/10 | 8.5/10 | 9.5/10 |
| Corporate suitability | 7.5/10 | 8.5/10 | 9.5/10 |
| Overall design preference | 7.8/10 | 8.4/10 | 9.5/10 |

These are my subjective design ratings, not measured usability scores.

**I would choose the pastel blue theme for our final PWA.** It gives us more flexibility to integrate AI, 3D models, animated backgrounds and glassmorphism while maintaining a corporate appearance.

The preview is a static design concept. The actual implementation would use your exact palette values, with dark navy text for accessibility and limited semantic colours for company statuses. The Coolors page could not be opened, so I used the hexadecimal values directly from your URL.

---

## You

Now tell me is there any integration of 3D model which you suggested me and the AI assistant

---

## ChatGPT

Yes, Ayush. Both the **interactive 3D model and AI assistant** are part of our proposed PWA. However, in the latest design mockup, only the 3D model is prominently visible. The AI assistant has not yet been visually integrated.

I would like to make both features distinctive and interconnected.

# 1. Interactive 3D model — Company Discovery Engine

<AsyncImageGroup query={["pastel blue transparent glass 3d magnifying glass floating document cards corporate search illustration","ice blue frosted glass 3d miniature office buildings floating orbital rings","abstract translucent blue glass data network sphere 3d render minimal"]} aspectRatio="5:4" layout="bento"/>

Rather than using a static 3D illustration, I propose a fully interactive model rendered using Three.js and React Three Fiber.

### How the model will behave

| User action | 3D model behaviour |
|---|---|
| Opens the website | Documents float and orbital rings rotate slowly |
| Moves the cursor | Model tilts towards the cursor |
| Starts typing | Magnifying glass begins scanning documents |
| Search finds companies | Matching document becomes highlighted |
| Opens a company | Company identity card moves into focus |
| No results found | Magnifying glass pauses and displays a subtle visual indication |
| Clears search | Model returns to its original floating state |

The 3D model would therefore respond to the actual application state rather than simply being decorative.

# 2. AI assistant — Discover AI

<row align="start" gap={3}>
  <AsyncImage query="minimal futuristic pastel blue translucent glass glowing AI assistant sphere orb white background 3d render" aspectRatio="1:1" maxWidth="128px"/>
  <col gap={1}>
    **Discover AI**

    A floating, animated intelligence orb positioned at the bottom-right corner of the application.

    It continuously floats gently, with a soft breathing animation and subtle blue glow.
  </col>
</row>

When the user clicks the orb:

- The background becomes blurred.
- The orb expands into a frosted-glass assistant panel.
- Suggested questions appear with smooth entrance animations.
- The user can search conversationally instead of manually selecting filters.

### Proposed assistant interface

<box border radius="2xl" background="#EDF2FB" theme="light" padding={3} gap={3}>
  <row align="center">
    <svg viewBox="0 0 80 80" width="48px" height="48px">
      <defs>
        <radialGradient id="orb">
          <stop offset="0%" stopColor="#FFFFFF"/>
          <stop offset="45%" stopColor="#D7E3FC"/>
          <stop offset="100%" stopColor="#ABC4FF"/>
        </radialGradient>
      </defs>
      <circle cx="40" cy="40" r="37" fill="#D7E3FC"/>
      <circle cx="40" cy="40" r="28" fill="url(#orb)" stroke="#FFFFFF" strokeWidth="2"/>
      <ellipse cx="40" cy="40" rx="34" ry="13" transform="rotate(-35 40 40)" stroke="#FFFFFF" fill="none" strokeWidth="1.5"/>
      <ellipse cx="32" cy="26" rx="10" ry="5" fill="#FFFFFF" opacity=".7"/>
    </svg>
    <col gap={0}>
      <title size="lg" color="#172745">Discover AI</title>
      <caption>Your intelligent company search assistant</caption>
    </col>
    <spacer/>
    <icon name="x" color="#172745"/>
  </row>
  <divider/>
  <box background="#FFFFFF" radius="lg" padding={3}>
    Hello! I can help you find, understand and compare companies. What are you looking for today?
  </box>
  <box background="#CCDBFD" radius="lg" padding={3}>
    Find active logistics companies in Rajasthan.
  </box>
  <box background="#FFFFFF" radius="lg" padding={3} gap={2}>
    I'll search the company directory using these criteria:
    <row wrap="wrap">
      {#each ["Logistics","Rajasthan","Active"] as s}
        <box background="#E2EAFC" radius="full" padding={2}>
          <text size="xs" color="#172745">{s}</text>
        </box>
      {/each}
    </row>
    <box background="#ABC4FF" radius="md" padding={2} align="center">
      <text weight="medium" color="#172745">Apply filters & view results</text>
    </box>
  </box>
  <caption>Suggested questions</caption>
  {#each ["Compare two similar companies","Find a company using its old name","Show companies incorporated before 2000"] as s}
    <row border radius="lg" padding={2} background="#F7F9FF">
      <icon name="sparkles" size="sm" color="#5375B4"/>
      <text size="sm">{s}</text>
      <spacer/>
      <icon name="arrow-up-right" size="sm"/>
    </row>
  {/each}
  <row background="#FFFFFF" border radius="lg" padding={3}>
    <text color="secondary" size="sm">Ask anything about the company directory...</text>
    <spacer/>
    <icon name="mic" color="#5375B4"/>
    <icon name="send" color="#5375B4"/>
  </row>
</box>
<caption>Proposed AI assistant wireframe, including an optional voice-input feature.</caption>

## AI assistant capabilities

| Feature | Functionality |
|---|---|
| Natural language search | Understand conversational queries |
| Intelligent filtering | Automatically apply state and status filters |
| Company comparison | Explain differences between companies |
| Spelling correction | Suggest relevant company names |
| Company summary | Summarize available company information |
| Historical name discovery | Identify companies using previous names |
| Voice search | Optional microphone-based input |
| Context awareness | Understand the currently selected company |
| Search assistance | Recommend alternatives when no results appear |

# 3. Connecting the AI assistant and 3D model

This is where I would introduce something more unique.

<box border radius="xl" padding={3} background="#EDF2FB" theme="light">
  <svg viewBox="0 0 340 280" width="100%">
    <defs>
      <radialGradient id="sphere">
        <stop offset="0%" stopColor="#FFFFFF"/>
        <stop offset="100%" stopColor="#ABC4FF"/>
      </radialGradient>
    </defs>
    {#each [0,30,60,90,120,150] as a}
      <ellipse cx="170" cy="130" rx="125" ry="47" transform={`rotate(${a} 170 130)`} stroke="#B6CCFE" fill="none" strokeWidth=".8"/>
    {/each}
    {#each [{x:70,y:55,t:"Search"},{x:270,y:55,t:"Filters"},{x:54,y:199,t:"Company data"},{x:286,y:199,t:"Comparison"}] as n}
      <path d={`M170 130 L${n.x} ${n.y}`} stroke="#8DA9E0" strokeDasharray="4 4"/>
      <circle cx={n.x} cy={n.y} r="23" fill="#E2EAFC" stroke="#FFFFFF" strokeWidth="2"/>
      <circle cx={n.x} cy={n.y} r="9" fill="#ABC4FF"/>
      <text x={n.x} y={n.y+38} fontSize="11" fill="#172745" textAnchor="middle">{n.t}</text>
    {/each}
    <circle cx="170" cy="130" r="49" fill="#D7E3FC" opacity=".8"/>
    <circle cx="170" cy="130" r="38" fill="url(#sphere)" stroke="white" strokeWidth="2"/>
    <ellipse cx="170" cy="130" rx="46" ry="15" transform="rotate(-35 170 130)" stroke="white" fill="none" strokeWidth="2"/>
    <text x="170" y="134" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#172745">Discover AI</text>
    <text x="170" y="267" fontSize="10" letterSpacing="2" textAnchor="middle" fill="#5375B4">CONNECTED INTELLIGENCE</text>
  </svg>
</box>

Imagine the user asks the AI assistant to compare two companies. The assistant retrieves the relevant records, the 3D model transitions into two floating company identity cards, and the comparison panel opens with a blurred background.

This would create a connected experience between the visual design and the actual functionality.

# 4. Technology required

| Technology | Purpose |
|---|---|
| Three.js | 3D rendering |
| React Three Fiber | Interactive 3D components |
| Drei | 3D materials, lighting and environments |
| GSAP | Cinematic animation sequences |
| Motion | Assistant and interface transitions |
| Gemini API (optional) | Generative AI capabilities |
| Fuse.js | Reliable fuzzy company search |
| Web Speech API (optional) | Voice input on supported browsers |
| Vercel Functions | Secure server-side AI API integration |

The core company search should continue working even if the AI API is unavailable or the device is offline.

# 5. My proposed final visual experience

<grid columns={2} gap={3}>
  {#each [{q:1,t:"Animated wallpaper",d:"Continuous pastel-blue aurora waves."},{q:2,t:"Interactive 3D engine",d:"Floating documents, magnifier and company identities."},{q:3,t:"Discover AI",d:"Animated intelligence orb with conversational search."},{q:4,t:"Glassmorphism",d:"Translucent surfaces and cinematic background blur."}] as f}
    <grid-item>
      <box border radius="lg" padding={3} gap={2}>
        {#if f.q===1}
          <AsyncImage query="soft pastel icy blue flowing aurora abstract liquid waves background minimal" aspectRatio="16:9"/>
        {:else if f.q===2}
          <AsyncImage query="3d frosted glass blue magnifying glass floating documents miniature corporate buildings" aspectRatio="16:9"/>
        {:else if f.q===3}
          <AsyncImage query="futuristic translucent pastel blue AI glowing orb floating glass sphere" aspectRatio="16:9"/>
        {:else}
          <AsyncImage query="light blue frosted glassmorphism floating UI panels blurred background interface design" aspectRatio="16:9"/>
        {/if}
        **{f.t}**
        <caption>{f.d}</caption>
      </box>
    </grid-item>
  {/each}
</grid>

I recommend keeping all four elements as our signature design features.

However, these are currently proposed integrations, not implemented functionality. A genuine generative AI assistant would require an API and secure backend, while the 3D model would require performance testing and a lightweight mobile fallback.

The ultimate goal is to build something that is **visually impressive enough to attract the judges' attention, but technically reliable enough to retain it.**

---

## You

please Remember our website also will be PWA and also responsive

---

## ChatGPT

Absolutely, Ayush! I'll remember that **PWA functionality and responsive design are mandatory requirements**, not optional enhancements.

## 1. Progressive Web App (PWA)

- Installable on supported mobile and desktop browsers.
- Offline company search across all 600 records after initial caching.
- Native app-like experience.
- Service worker and web app manifest.
- Locally saved companies, search history and preferences.
- Custom application icon and installation interface.
- Secure HTTPS deployment.

## 2. Fully responsive design

<grid columns={3} gap={2}>
  {#each [{n:"Desktop",i:"monitor",s:"1440px+",d:"Full 3D experience, expanded layout and detailed animations."},{n:"Tablet",i:"tablet",s:"768–1439px",d:"Adaptive layout, optimized 3D and touch controls."},{n:"Mobile",i:"smartphone",s:"320–767px",d:"Mobile-first layout, bottom navigation and lightweight animations."}] as v}
    <grid-item>
      <box border radius="lg" padding={3} align="center" gap={2}>
        <icon name={v.i} size="3xl" color="secondary"/>
        **{v.n}**
        <caption>{v.s}</caption>
        <text size="sm" textAlign="center">{v.d}</text>
      </box>
    </grid-item>
  {/each}
</grid>

## 3. Our consolidated project requirements

<card gap={2}>
  <title size="lg">FileSure Discover — Project requirements</title>
  <divider/>
  {#each ["Genuine Progressive Web App (PWA)","Fully responsive desktop, tablet and mobile design","Approved pastel-blue colour palette","Premium glassmorphism interface","Continuously animated background wallpaper","Interactive and attractive 3D models","Background blur when opening overlays","Smooth cinematic transitions","Discover AI assistant","Intelligent fuzzy search","Current name, former name and company number search","State and status filtering","Company comparison","Company identity and name history","Saved companies and recent searches","Professional empty and error states","Offline search functionality","Free public deployment","Performance and accessibility optimization"] as f}
    <row align="center">
      <icon name="check-circle-filled" color="success" size="sm"/>
      <text size="sm">{f}</text>
    </row>
  {/each}
</card>

All these requirements will carry forward into our final product specification.

Most importantly, we will **not sacrifice PWA functionality, mobile responsiveness, search accuracy or loading performance for the sake of animations and 3D effects.** The core search must remain functional even when the AI assistant is unavailable.

---

## You

<Your Role>
act as an professioanl senior Prompt engineer generate a prompt for this idea and all the requirements which i suggested you and also you suggested me too and implement all the requirements of the task dont compromise anything in task 
</Your Role >

<Output >
generate a Prompt for Claude.ai so that i can easily copy paste that prompt in the chat of Claude , make the site professional, impressive, attracitve , fulfill all the requirements of task , my additional features, animated, 3D model , AI assistant, my suggested theme, blurry background
And keep in mind that if any user will come our page first time then without any guidance they can understand our model and can useable for him/her easily and i can suggest you please add one more simple feature which is floated on our website that can be step of use our website in easier way but this feature is should me compact and more impressive and after reading that steps user can easily understand all the steps if he was not able to understand the working the site at his first sight so this will be helpul for him 
</Output >

---

## ChatGPT

Ayush, I have consolidated FileSure's original task, all your approved design requirements, my proposed technical features, and your new suggestion for a compact floating user guide.

I would name your new feature **Discover Guide**. Rather than displaying a lengthy tutorial or forcing first-time users through onboarding, it will be an elegant, floating, optional interactive guide.

The following is a comprehensive **master implementation prompt for Claude.ai**. It instructs Claude to behave like a senior product development team, rather than simply generate a generic website.

Before submitting this prompt, upload your `companies.csv` file to Claude.

# Master prompt for Claude.ai

<WritingBlock id="82641" variant="standard"># MASTER PROJECT SPECIFICATION — FILESURE DISCOVER

## 1. Your role

Act as a highly experienced multidisciplinary product development team consisting of:

- Senior Full-Stack Software Engineer
- Senior UI/UX Designer
- Product Architect
- Progressive Web App Specialist
- Search Algorithm Engineer
- Generative AI Engineer
- Three.js and WebGL Developer
- Motion Graphics and Animation Designer
- Mobile Application Designer
- Quality Assurance Engineer
- Accessibility and Performance Specialist

Your responsibility is to design and implement a complete, production-quality, visually exceptional, intelligent, responsive Progressive Web App named **FileSure Discover**.

Do not create a generic AI-generated website, a basic search dashboard, a static prototype, or a partially functional demonstration.

Build a polished, fully functional application that demonstrates excellent product thinking, technical implementation, creativity, accessibility, responsiveness, and professional design.

---

## 2. Project background

I have been shortlisted for Round 2 of the FileSure internship recruitment process.

As part of this round, FileSure has assigned applicants a practical website development task. The use of AI development tools is explicitly permitted.

The application will be evaluated on both technical functionality and design quality.

I want to create a competitive submission that not only satisfies every mandatory requirement but also introduces meaningful additional functionality and an exceptional user experience.

The intended users are:

- Chartered Accountants
- Lawyers
- Business owners
- Corporate professionals
- Financial researchers
- Company information researchers

Design the application as if it were going live on FileSure's website tomorrow.

Do not misrepresent the application as an officially launched FileSure product. It is an internship assessment submission.

---

## 3. Original FileSure problem statement — mandatory requirements

The original task provided by FileSure is:

> People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway.
>
> It should:
>
> - Find companies by name, old name or company number, even with a spelling mistake.
> - Show enough to tell two similar companies apart.
> - Filter by state and status.
> - Make it clear when nothing matches, and what to try next.
>
> Then put the page online on any free host such as GitHub Pages, Vercel or Netlify.
>
> Design counts as much as the code.
>
> Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners.
>
> We will judge:
>
> - How clear and pleasant it is to use, the first time, with no instructions.
> - Layout, typography, spacing and colour.
> - How it looks and works on a phone as well as on a laptop.
> - What it shows when the input is empty, wrong, or very long.

Every requirement in this problem statement is compulsory.

Do not compromise, omit, simplify away, or replace any mandatory requirement with decorative functionality.

Additional features must complement the original task rather than distract from it.

---

## 4. Product identity

Application name: **FileSure Discover**

Product category: Intelligent Company Discovery and Identification Platform

Application type: Responsive, installable Progressive Web App

Design concept: **Aurora Glass — Futuristic Corporate Intelligence**

Primary headline:

**Find the right company.**

Supporting description:

Search by company name, former name or company number — even with spelling variations.

The product should communicate:

- Trust
- Intelligence
- Accuracy
- Simplicity
- Professionalism
- Modern technology
- Reliability
- Premium craftsmanship

The experience should combine the simplicity of a modern search engine, the refinement of a premium SaaS product, and the functionality of a professional corporate information platform.

---

## 5. Dataset requirements

I have uploaded the original `companies.csv` file provided by FileSure.

Use this uploaded CSV as the authoritative source of company information.

The expected columns include:

- `company_number`
- `name`
- `old_name`
- `state`
- `incorporated`
- `status`
- `paid_up_capital_inr`

Before implementation:

1. Inspect the complete CSV.
2. Verify the actual column names.
3. Verify the total number of records.
4. Identify missing values.
5. Identify duplicate or similar company names.
6. Identify companies with former names.
7. Identify historical names associated with multiple companies.
8. Examine company number formats.
9. Examine state and status distributions.
10. Identify suitable real dataset examples for search demonstrations and test cases.

Do not fabricate company records.

Do not invent incorporation dates, capital values, company numbers, directors, ownership relationships, registered addresses, name-change dates, or financial information.

All displayed company information must originate from the uploaded dataset.

Treat the dataset as synthetic demonstration data, not verified real-world company registry information.

Preserve all valid records.

Convert the CSV into an optimized JSON dataset at build time if appropriate.

The application should support searching the entire dataset locally without requiring a database or external search API.

---

## 6. Mandatory technology stack

Use a modern, maintainable, production-oriented technology stack.

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Custom CSS design tokens
- Lucide React icons

### Search and data processing

- Fuse.js
- Custom query normalization
- Custom relevance ranking
- Papa Parse or build-time CSV-to-JSON conversion

### Animation and visual experience

- GSAP
- Motion
- Three.js
- React Three Fiber
- Drei
- Lightweight WebGL shaders where appropriate
- CSS animations and transitions
- CSS backdrop-filter

Use animation libraries selectively and avoid duplicating animation responsibilities unnecessarily.

### Progressive Web App

- vite-plugin-pwa
- Workbox
- Web App Manifest
- Service Worker
- Cache Storage
- LocalStorage or IndexedDB where appropriate

### AI integration

- Gemini API or another suitable configurable LLM provider
- Secure serverless backend endpoint
- Structured JSON output validation
- Deterministic local dataset retrieval

### Testing

- Vitest
- React Testing Library
- Playwright
- Lighthouse
- Accessibility testing tools

### Deployment

Prefer Vercel or Netlify because they support free frontend hosting and serverless functionality.

The core application must remain deployable as a static website even if the optional external AI integration is not configured.

Avoid unnecessary paid services, complex infrastructure, databases, authentication systems, and API dependencies.

---

## 7. Approved colour palette — strictly follow

Use the following approved pastel-blue palette:

- `#EDF2FB`
- `#E2EAFC`
- `#D7E3FC`
- `#CCDBFD`
- `#C1D3FE`
- `#B6CCFE`
- `#ABC4FF`

Palette reference:

https://coolors.co/palette/edf2fb-e2eafc-d7e3fc-ccdbfd-c1d3fe-b6ccfe-abc4ff

Use these colours consistently across the light theme.

### Colour allocation

- Main background: `#EDF2FB`
- Secondary background: `#E2EAFC`
- Glass surfaces: `#D7E3FC` with suitable transparency
- Animated background waves: `#CCDBFD`
- Selected elements: `#C1D3FE`
- Interactive highlights: `#B6CCFE`
- Primary action surfaces: `#ABC4FF`

Use dark navy or charcoal typography where necessary for readability and accessibility.

Use white and translucent white for glass reflections and highlights.

Limited semantic colours may be used for company statuses, warnings, success messages, and errors.

Do not introduce unnecessary decorative colours.

Avoid:

- Golden or bronze themes
- Excessively saturated gradients
- Neon cyberpunk colours
- Random purple accents
- Heavy dark backgrounds in the default light theme
- Excessive visual contrast between unrelated components

The default appearance must be light, airy, premium, futuristic, and corporate.

Provide an optional professionally designed dark mode using complementary navy-based colours.

Persist the user's theme preference.

---

## 8. Visual design philosophy

Create a premium design system based on:

**Aurora Glass + Liquid Glass + Interactive 3D + Cinematic Motion**

The interface must feel carefully handcrafted rather than generated from a standard AI website template.

### Typography

Use a refined typography system:

- Manrope or a similarly modern professional font for headings
- Inter for body text
- IBM Plex Mono for company numbers and technical identifiers

Use clear visual hierarchy, consistent font sizes, comfortable line heights, and balanced spacing.

### Layout

- Generous but purposeful whitespace
- Consistent spacing system
- Balanced visual composition
- Clearly defined primary actions
- Strong alignment
- Responsive content widths
- Thoughtful information density

### Glassmorphism

Implement premium translucent surfaces using:

- Frosted-glass panels
- Subtle background blur
- Soft white borders
- Controlled transparency
- Gentle layered shadows
- Refined light reflections
- Depth through overlapping surfaces

Glassmorphism must not reduce text readability.

Avoid making every component excessively transparent.

Search results and company information must remain easy to read against the animated background.

---

## 9. Continuously animated background wallpaper

The website must not use a completely static solid-colour background.

Create a signature animated background named **Aurora Flow**.

The wallpaper should contain:

- Continuously flowing pastel-blue aurora waves
- Smooth animated mesh gradients
- Translucent silk-like flowing shapes
- Subtle depth and layered movement
- Slowly floating white and blue particles
- Gentle ambient lighting
- Optional subtle cursor-responsive parallax

The animation should run continuously while the application is visible, unless reduced-motion preferences or performance constraints require otherwise.

The wallpaper must feel sophisticated, calming, and futuristic.

Do not create a distracting gaming-style background.

### Behaviour

On the landing page:

- Richer visual movement
- Larger flowing shapes
- More pronounced depth

On search results:

- Slower and less prominent motion
- Increased surface opacity
- Maximum text readability

When a modal opens:

- Background motion becomes more subtle
- Background is blurred
- Foreground receives visual focus

On mobile:

- Use optimized lightweight animations
- Reduce particle counts
- Avoid excessive WebGL rendering
- Preserve the visual identity

Respect `prefers-reduced-motion`.

Provide a user-accessible motion preference allowing animations to be reduced or disabled.

Pause expensive animations when the page is hidden.

---

## 10. Interactive 3D model — Company Discovery Engine

Create a highly attractive and interactive 3D hero model using Three.js, React Three Fiber, and Drei.

Do not use only a static image and describe it as a 3D model.

### Main 3D composition

The scene should contain:

- A translucent glass magnifying glass
- Floating frosted-glass company identity documents
- Miniature modern corporate buildings
- Delicate orbital rings
- Small floating glass spheres
- Soft blue reflections
- Layered translucent materials
- Refined ambient and directional lighting

Use the approved pastel-blue palette.

The model should resemble a premium corporate intelligence visualization rather than a cartoon or gaming asset.

### Interactive behaviour

When the website opens:

- The model enters with a smooth cinematic animation.
- Company documents float gently.
- Orbital rings rotate slowly.
- The magnifying glass moves subtly.

When the cursor moves:

- The scene responds with controlled parallax.
- The model gently tilts towards the cursor.

When the user starts typing:

- The magnifying glass begins a subtle scanning animation.

When a valid search returns results:

- A relevant document receives a visual highlight.
- The model transitions into a successful discovery state.

When no results are found:

- The scanning animation pauses.
- The model displays a subtle neutral indication.

When the search is cleared:

- The scene returns to its default floating state.

The visual states must respond to actual search application state.

Do not use random animations that imply nonexistent search activity.

### Optional company identity constellation

Within company details, provide an optional visualization connecting the company identity to its available attributes:

- Current name
- Former name
- Company number
- State
- Status
- Incorporation date
- Paid-up capital

These connections represent attributes of one company, not ownership or corporate relationships.

### Performance requirements

- Lazy-load the 3D scene.
- Do not block the search interface while loading.
- Use optimized geometry.
- Limit device pixel ratio.
- Avoid unnecessary high-resolution textures.
- Provide a lightweight SVG or CSS fallback.
- Support devices without WebGL.
- Respect reduced-motion preferences.
- Ensure all essential functionality works without 3D.

The 3D experience should enhance the product, not become a dependency for using it.

---

## 11. Application information architecture

Build the following primary application sections:

1. Search / Home
2. Search Results
3. Company Details
4. Company Comparison
5. Saved Companies
6. Recent Searches
7. Discover AI
8. Discover Guide
9. PWA Installation
10. Settings and Preferences

Keep the navigation compact.

Do not introduce unnecessary pages, administrative dashboards, or complex navigation hierarchies.

The search functionality must always remain the central product experience.

---

## 12. Landing page design

Create a premium, immediately understandable landing page.

### Navigation bar

Design a floating frosted-glass navigation bar containing:

- FileSure Discover branding
- Search
- Compare
- Saved
- Recent
- Install App
- Theme toggle

Use a smooth animated active-navigation indicator.

Provide a responsive navigation arrangement for smaller screens.

### Hero section

Desktop layout:

- Left side: Product headline, supporting description, search input and examples.
- Right side: Interactive 3D Company Discovery Engine.

Mobile layout:

- Prioritize the headline and search input.
- Place the lightweight 3D visual below or alongside the primary content where appropriate.
- Do not make users scroll past a large illustration before accessing search.

### Hero headline

Find the right company.

### Supporting text

Search by company name, former name or company number — even with spelling variations.

### Search bar

Create a prominent, visually refined search bar containing:

- Search icon
- Clear descriptive placeholder
- Text input
- Clear input button
- Search action
- Optional voice-search control

Placeholder:

Search a company, old name or company number...

Provide live suggestions as users type.

Include a compact keyboard shortcut hint on desktop.

### Example searches

Display clickable example searches taken from actual records in the uploaded dataset.

Include examples demonstrating:

- Partial company name
- Former company name
- Company number
- Typo-tolerant search

Do not use fabricated examples presented as dataset records.

### Product capabilities

Show a compact supporting feature strip:

- Typo-tolerant search
- Current and former names
- State and status filtering
- Compare similar companies

### Dataset statistics

Optionally display a small, elegant statistics strip using dynamically calculated dataset values:

- Total companies
- Number of states
- Number of status categories

Do not turn the landing page into an analytics dashboard.

---

## 13. Intelligent company search engine — highest priority

The search engine is the most important technical component.

Do not implement a basic substring-only search.

Build a hybrid search engine combining:

- Exact matching
- Prefix matching
- Substring matching
- Token-based matching
- Fuzzy matching
- Custom relevance ranking
- Query normalization
- Historical name matching
- Company number matching

### Query normalization

Handle:

- Uppercase and lowercase variations
- Leading and trailing spaces
- Multiple spaces
- Punctuation
- Hyphens
- Common company suffix abbreviations
- Common legal-name formatting differences

Normalize equivalent terms such as:

- Pvt and Private
- Ltd and Limited
- Pvt. Ltd. and Private Limited

Preserve original company names for display.

Do not modify the authoritative dataset values.

### Search capabilities

Support:

1. Exact registered company name
2. Partial company name
3. Misspelled company name
4. Former company name
5. Misspelled former company name
6. Exact company number
7. Partial company number
8. Company number containing minor typing errors
9. Case-insensitive search
10. Abbreviation-based search
11. Word-order variations
12. Extra spaces and punctuation
13. Multi-word searches

For approximate company-number matches, clearly label the result as a possible match rather than an exact identifier match.

Never silently replace an entered company number with a different number.

### Relevance ranking

Prioritize results using a carefully designed ranking strategy:

- Exact company number
- Exact current company name
- Exact former company name
- Strong company-number prefix or partial match
- Strong current-name prefix match
- Strong historical-name match
- Multi-token matches
- Fuzzy spelling matches

Tune ranking weights against the actual dataset.

Prevent generic terms such as Private, Limited, India, or common industry words from dominating relevance.

Avoid returning irrelevant companies merely to populate the results page.

For short queries, apply stricter fuzzy matching thresholds.

Use deterministic tie-breaking.

Return all relevant companies when multiple companies share a name or former name.

### Performance

- Preprocess and index the dataset efficiently.
- Debounce live search where appropriate.
- Avoid expensive recomputation on every keystroke.
- Keep the input responsive.
- Prevent excessively long queries from causing performance problems.
- Render results efficiently.

### Explainable search

Every relevant search result should explain why it appeared.

Examples:

- Exact company number match
- Registered name match
- Former name match
- Partial company name match
- Possible spelling match
- Abbreviation match

Highlight matching words within company names and former names.

When appropriate, display a helpful spelling suggestion.

Do not show misleading confidence percentages unless they have a defensible meaning.

---

## 14. Natural language search

Integrate natural language search into the main search experience.

Support queries such as:

- Active logistics companies in Rajasthan
- Companies incorporated before 2000
- Healthcare companies in Telangana
- Companies with paid-up capital above 1 crore
- Active companies incorporated after 2010

Implement a deterministic local query parser for common natural language patterns.

Recognize:

- Company name terms
- State
- Status
- Incorporation year
- Date ranges
- Paid-up capital conditions

Convert recognized conditions into visible, editable filter chips.

Allow users to remove or modify automatically detected filters.

If the query cannot be reliably interpreted, preserve it as a normal search query or ask for clarification.

Do not silently discard important parts of the query.

The deterministic natural language search should continue working offline.

---

## 15. Search results workspace

When the user searches, smoothly transition the landing page into a professional search workspace.

The transition should feel natural and continuous.

### Results toolbar

Include:

- Persistent search input
- State filter
- Status filter
- Active filter chips
- Clear filters
- Result count
- Sort options

Optional advanced filters:

- Incorporation year
- Paid-up capital range

Keep advanced filters collapsed by default to preserve simplicity.

### Mandatory filters

State and status filtering must be fully functional.

Support combined filters.

Allow users to remove individual filters.

Provide a clear reset action.

If appropriate, display available result counts for filter options.

### Sorting

Support:

- Relevance
- Company name A–Z
- Company name Z–A
- Newest incorporation
- Oldest incorporation
- Highest paid-up capital
- Lowest paid-up capital

Use relevance as the default search sorting method.

### Company result cards

Each result should provide enough information to distinguish similar companies.

Display:

- Full registered company name
- Company number
- Former company name, when available
- State
- Status
- Incorporation date
- Paid-up capital
- Search match explanation
- Save action
- Compare selection
- View details action

Use Indian currency formatting.

Format dates consistently.

Preserve full company numbers.

Avoid hiding critical information behind unnecessary interactions.

On desktop, use compact, readable horizontal result cards.

On mobile, use vertically structured cards with comfortable touch targets.

### Animations

- Staggered result entrance
- Subtle hover elevation
- Controlled 3D tilt on desktop
- Animated matching-text emphasis
- Smooth filtering transitions
- Bookmark feedback

Do not replay large entrance animations on every keystroke.

Do not allow animations to delay access to results.

---

## 16. Company details experience

When a user selects a company, open an elegant company details panel.

Desktop:

- Floating modal or right-side details drawer.

Mobile:

- Full-screen details sheet or accessible bottom sheet.

### Background blur

When the details panel opens:

- Blur the background approximately 12–18 px where appropriate.
- Apply a subtle overlay.
- Reduce background motion.
- Animate the foreground panel into focus.
- Prevent unintended interaction with background content.

When the panel closes:

- Smoothly restore the background.
- Restore focus to the triggering element.
- Preserve search results and scroll position.

### Company details content

Display:

- Full company name
- Company number
- Company status
- State
- Incorporation date
- Paid-up capital
- Former company name
- Search match explanation

Provide:

- Copy company number
- Copy company details
- Save company
- Add to comparison
- Share company link

### Company name history

If a former name exists, display an elegant visual relationship:

Former registered name → Current registered name

Do not invent the date of the name change.

If no former name exists, display:

No former name available in the provided dataset.

Do not claim that the company has never changed its name.

---

## 17. Company comparison module

Create a fully functional company comparison feature.

This feature directly addresses FileSure's requirement to distinguish similar companies.

Allow users to select two or three companies.

Display a compact floating comparison tray when companies are selected.

The tray should show:

- Selected company count
- Selected company names
- Remove selection
- Compare action
- Clear selection

When opened, display a premium comparison workspace with background blur where appropriate.

Compare:

- Registered company names
- Company numbers
- Former names
- State
- Status
- Incorporation date
- Paid-up capital

Highlight meaningful differences without hiding matching values.

Allow users to remove or replace companies.

On mobile, provide a readable comparison layout without causing page-wide horizontal overflow.

Do not generate unsupported financial recommendations, company rankings, or legal risk assessments.

---

## 18. Discover AI — intelligent assistant

Create an integrated assistant named **Discover AI**.

Do not implement a generic chatbot unrelated to the company search task.

### Visual appearance

Position a floating animated AI orb near the bottom-right corner.

The orb should resemble:

- A translucent pastel-blue glass sphere
- Soft internal illumination
- Subtle rotating orbital rings
- Gentle breathing animation
- Refined glass reflections

Include a clear accessible label.

When the user opens the assistant:

- The orb smoothly expands or transitions into a frosted-glass assistant panel.
- The background becomes blurred.
- Suggested questions appear.
- The assistant receives visual focus.

Ensure the assistant does not obscure the search bar, mobile navigation, or important actions.

### Assistant capabilities

Implement:

1. Conversational company search
2. Natural language query interpretation
3. Automatic filter application
4. Former company name discovery
5. Spelling assistance
6. Company information summaries
7. Company comparison explanations
8. Suggestions when no results are found
9. Context awareness for selected companies
10. Suggested follow-up questions
11. Optional voice input on supported browsers

### Example interactions

User:

Find active logistics companies in Rajasthan.

Assistant:

Identify the company search term, state, and status. Display the interpreted criteria and provide an action to apply them.

User:

Compare these two companies.

Assistant:

Use the currently selected company records to explain their factual differences.

User:

Find the company previously known as this name.

Assistant:

Search the former-name field and return relevant records.

### AI architecture

Use the LLM primarily to:

- Interpret natural language
- Produce structured search criteria
- Explain retrieved company information
- Suggest relevant next actions

Use the deterministic local search engine to retrieve actual company records.

Do not allow the LLM to invent company data.

Validate all structured AI output.

Use a constrained schema for search criteria.

Never execute arbitrary model-generated code.

Treat dataset values and user input as untrusted data.

Prevent prompt injection from changing the assistant's intended purpose.

### API security

- Store API keys in server-side environment variables.
- Never expose API keys in frontend source code.
- Use a secure serverless endpoint.
- Validate request inputs.
- Add appropriate request limits.
- Handle API failures gracefully.
- Include request timeouts.
- Avoid sending unnecessary information to external AI providers.

### Offline and unconfigured behaviour

If the AI API is unavailable, offline, rate-limited, or not configured:

- Preserve all core company search functionality.
- Provide local rule-based search assistance.
- Clearly indicate that generative AI is unavailable.
- Continue supporting deterministic company summaries and common filter commands.

Do not falsely present rule-based functionality as a live LLM response.

The deployed application must remain usable without requiring the evaluator to supply an API key.

---

## 19. Discover Guide — compact floating interactive user guide

Create an additional feature named **Discover Guide**.

This is a mandatory additional product requirement.

The website should be immediately understandable without instructions. However, if a first-time user needs assistance, this feature should provide a quick and elegant explanation.

### Design

Create a compact floating guide trigger using:

- A question-mark, compass, or book-open icon
- A small frosted-glass surface
- A subtle breathing or floating animation
- A short accessible label such as Quick Guide

Position it so it does not conflict with the Discover AI orb.

On desktop, it may be positioned near the lower-left corner.

On mobile, place it in a suitable accessible location without covering the bottom navigation or primary controls.

### Opening behaviour

When clicked:

- Smoothly expand into a compact frosted-glass guide panel.
- Blur the background where appropriate.
- Display an elegant progress indicator.
- Show concise, visually understandable steps.
- Allow the user to close the guide at any time.

### Guide content

Step 1 — Search a company

Enter a company name, former name or company number. Spelling mistakes are supported.

Step 2 — Refine your results

Use state and status filters to narrow down relevant companies.

Step 3 — Explore company details

Select a company to view its complete available information and former name.

Step 4 — Compare similar companies

Select two or three companies and compare their information.

Step 5 — Ask Discover AI

Use the assistant for conversational search, comparisons and company information.

Step 6 — Save or install

Save companies for later or install the PWA for offline access.

### Interactive guided tour

Provide an optional Start Tour action.

When activated:

- Highlight the actual relevant interface element.
- Dim or blur surrounding content.
- Display a concise contextual explanation.
- Provide Next, Back, Skip, and Finish actions.
- Show the current step and total steps.
- Automatically navigate to the relevant application section if required.

Do not highlight nonexistent or hidden elements.

Adapt the tour to the current screen size.

### First-time user behaviour

On the first visit:

- Optionally show a subtle, dismissible hint near the guide trigger.
- Do not automatically open a full-screen tutorial.
- Do not force the user to complete onboarding.
- Do not interrupt immediate access to search.

Persist whether the user has dismissed or completed the guide.

Allow users to reopen it whenever needed.

The guide should be compact, professional, helpful, and visually consistent with the rest of the application.

It must not become a substitute for intuitive UI design.

---

## 20. Saved companies and recent searches

Implement local research productivity features.

### Saved companies

Allow users to:

- Save companies
- Remove saved companies
- View saved company details
- Add saved companies to comparison
- Search within saved companies
- Clear saved companies with confirmation

Persist saved company identifiers locally.

### Recent searches

Store a limited number of recent searches locally.

Allow users to:

- Repeat a previous search
- Remove individual entries
- Clear search history

Do not require login or account creation.

Do not transmit saved companies or search history to external services unnecessarily.

Provide professional empty states for both sections.

---

## 21. Shareable company and search links

Implement shareable URLs.

Allow users to share:

- A selected company
- A search query
- Selected filters

Use URL parameters or another reliable routing approach.

Opening a shared link should restore the relevant application state.

Handle invalid company identifiers and malformed URL parameters gracefully.

Use the Web Share API where supported.

Provide a copy-link fallback.

Ensure deep links work correctly on the chosen hosting platform.

---

## 22. Edge cases and exceptional states

FileSure explicitly evaluates empty, wrong, and excessively long inputs.

Implement professionally designed states for every important scenario.

### Empty input

Display:

- Clear search instructions
- Clickable example searches
- Optional recent searches
- A welcoming visual state

Do not automatically display an overwhelming list of all companies.

### Whitespace-only input

Treat it as empty.

### Misspelled input

Return relevant approximate matches where justified.

Clearly identify possible spelling matches.

Provide a helpful correction suggestion when appropriate.

### No matching companies

Display:

We couldn't find a matching company.

Provide useful next actions:

- Check the spelling.
- Try a shorter company name.
- Search using the former name.
- Search using the company number.
- Clear selected filters.

Do not fabricate results.

### Filters exclude all results

Clearly distinguish this from a search query with no matching records.

Offer a direct Clear Filters action.

### Very long input

- Prevent layout overflow.
- Keep the input responsive.
- Apply a documented reasonable query-length limit.
- Explain when the query is too long.
- Allow the user to shorten or clear the input.
- Avoid application freezing or crashes.

### Special characters

Handle punctuation, symbols, pasted text, Unicode characters, and malformed identifiers safely.

### Similar company names

Return and distinguish relevant companies using their identifiers and attributes.

### Duplicate former names

Return all relevant companies.

### Missing data

Display a neutral unavailable-data state.

Do not invent missing values.

### Loading state

Use lightweight skeleton loading or subtle progress indicators only when genuine loading occurs.

Do not artificially delay results to showcase animations.

### Offline state

Display a compact offline indicator.

Continue supporting cached search functionality.

### AI unavailable

Display a clear message and provide local assistance.

### 3D unavailable

Use a visually consistent lightweight fallback.

### Unexpected error

Provide a helpful recovery action without exposing sensitive internal error details.

---

## 23. Progressive Web App — mandatory

This application must be a genuine Progressive Web App.

Do not simply create a responsive website and label it a PWA.

Implement:

### Web App Manifest

Include:

- Application name
- Short name
- Description
- Start URL
- Scope
- Standalone display mode
- Theme colour
- Background colour
- Suitable application icons
- Maskable icons

Provide appropriate icon sizes, including 192×192 and 512×512.

### Service worker

Implement reliable caching for:

- Application shell
- JavaScript and CSS assets
- Fonts
- Essential icons
- Company dataset
- Essential local visual assets

Use appropriate caching strategies.

Avoid stale or broken application updates.

### Offline functionality

After successful initial loading and caching, users should be able to:

- Open the application offline
- Search the complete company dataset
- Use fuzzy search
- Apply state and status filters
- View company details
- Compare companies
- Access saved companies
- Access recent searches
- Use supported local natural language commands
- Open the Discover Guide

External generative AI may require an internet connection.

Clearly communicate that limitation.

### Installation experience

Provide a polished Install App action.

Use the browser's installation mechanism when supported.

For platforms without a programmable install prompt, provide concise platform-appropriate instructions.

Do not display a misleading installation success message.

Detect installed standalone mode where possible.

### Update management

Provide a compact notification when a new application version is available.

Allow the user to refresh safely.

### PWA verification

Test:

- Manifest validity
- Service worker registration
- Offline behaviour
- Cache initialization
- Installability on supported platforms
- Standalone launch
- Update handling
- HTTPS deployment

Do not claim successful installation or offline functionality unless tested.

---

## 24. Fully responsive design — mandatory

The application must be professionally responsive across:

- Small mobile phones
- Standard mobile phones
- Large mobile phones
- Tablets
- Laptops
- Desktop monitors
- Large desktop displays

Test representative viewport widths including:

- 320 px
- 375 px
- 390 px
- 430 px
- 768 px
- 1024 px
- 1280 px
- 1440 px
- 1920 px

### Desktop experience

- Spacious hero layout
- Interactive 3D model
- Floating glass navigation
- Inline filters
- Compact horizontal search results
- Side-panel company details
- Side-by-side comparison
- Keyboard shortcuts

### Tablet experience

- Adaptive hero composition
- Optimized 3D rendering
- Flexible filter layout
- Touch-friendly cards
- Responsive overlays

### Mobile experience

- Search-first layout
- Compact navigation
- Comfortable touch targets
- Bottom navigation where useful
- Filter bottom sheets
- Vertically structured company cards
- Full-screen company details where appropriate
- Optimized comparison experience
- Accessible AI assistant
- Compact Discover Guide
- Lightweight animated wallpaper
- Optimized 3D fallback when necessary

Account for mobile safe areas and the virtual keyboard.

Avoid horizontal page overflow.

Avoid clipped buttons, overlapping floating controls, unreadable text, and inaccessible modals.

Do not merely shrink the desktop design.

Create a thoughtfully designed mobile experience.

---

## 25. Animation and micro-interaction system

Create a consistent animation language across the application.

Include:

- Cinematic initial entrance
- Floating 3D objects
- Continuously animated aurora wallpaper
- Smooth navigation transitions
- Animated active-tab indicators
- Search input focus animations
- Search result entrance animations
- Filter-chip transitions
- Subtle card hover effects
- Bookmark feedback
- Comparison tray transitions
- Modal spring animations
- Background blur transitions
- AI orb breathing animation
- AI assistant expansion
- Discover Guide transitions
- Subtle button press feedback
- Theme transitions

Use appropriate easing and consistent motion timing.

Prefer short interaction animations, generally around 150–350 milliseconds.

Use slower ambient animation cycles for decorative background motion.

Do not make users wait for animations before accessing functionality.

Do not use excessive bouncing, flashing, shaking, or distracting effects.

Do not hijack native scrolling.

Support reduced-motion preferences.

---

## 26. Accessibility and intuitive first-time usability

This requirement is extremely important.

A first-time visitor should understand the application immediately without requiring a tutorial.

### Usability principles

- One obvious primary action.
- Clear search placeholder.
- Helpful example queries.
- Familiar navigation labels.
- Predictable interaction behaviour.
- Clear result information.
- Visible filters.
- Helpful empty states.
- Consistent actions.
- Minimal cognitive load.

Avoid unnecessary terminology.

### Accessibility requirements

Aim for WCAG 2.2 AA compatibility.

Implement:

- Semantic HTML
- Accessible input labels
- Meaningful button names
- Keyboard navigation
- Visible focus indicators
- Accessible modal focus management
- Escape-to-close behaviour
- Focus restoration
- Appropriate colour contrast
- Screen-reader-friendly search result announcements
- Accessible form validation
- Reduced-motion support
- Comfortable touch targets

Do not communicate company status using colour alone.

### Keyboard shortcuts

Where appropriate:

- Ctrl/Cmd + K: Focus search
- Arrow keys: Navigate search suggestions
- Enter: Execute or select search
- Escape: Close active overlay

Do not override essential browser or accessibility shortcuts unnecessarily.

---

## 27. Performance optimization

The website must remain fast despite its premium visual design.

Performance is a core product requirement.

Implement:

- Lazy-loaded 3D components
- Route or component-level code splitting
- Optimized JavaScript bundles
- Efficient search indexing
- Memoization where useful
- Lightweight assets
- Optimized font loading
- Controlled animation rendering
- Efficient result rendering
- Responsive image handling
- Appropriate caching
- Graceful WebGL fallback
- Reduced-motion support
- Visibility-aware animation scheduling

Keep the search input interactive even if decorative assets are still loading.

Do not block the application on the AI API.

Do not use expensive background effects on low-performance devices.

Aim for strong Lighthouse results, with aspirational targets of:

- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 90+

Measure actual results and report them honestly.

Do not claim scores that have not been measured.

---

## 28. Security and privacy

Implement sensible production security practices.

- Never expose API keys.
- Validate user input.
- Avoid unsafe HTML rendering.
- Safely highlight matching text.
- Validate URL parameters.
- Validate AI-generated structured data.
- Add appropriate API request limits.
- Avoid unnecessary external requests.
- Do not collect unnecessary personal information.
- Do not require user accounts.
- Keep saved companies and recent searches local.
- Avoid misleading claims about company verification.

Provide a concise data-source note explaining that the application uses FileSure's synthetic assessment dataset.

---

## 29. Testing and quality assurance

Do not consider the application complete until its core functionality has been tested.

### Search tests

Create tests using actual records from the CSV.

Cover:

- Exact current name
- Partial current name
- Misspelled current name
- Exact former name
- Misspelled former name
- Exact company number
- Partial company number
- Mistyped company number
- Case variations
- Abbreviations
- Word-order variations
- Extra spaces
- Similar company names
- Shared former names
- Empty input
- Whitespace-only input
- Special characters
- Very long input
- Completely irrelevant input

### Filter tests

Test:

- State filter
- Status filter
- Combined filters
- Removing individual filters
- Clearing all filters
- No results after filtering
- Sorting with filters

### Feature tests

Test:

- Company details
- Company comparison
- Saving companies
- Recent searches
- Copy functionality
- Shareable links
- Theme persistence
- Discover AI
- AI fallback
- Discover Guide
- Interactive guided tour
- Modal focus management

### PWA tests

Test:

- Initial cache
- Offline reload
- Offline company search
- Offline company details
- Offline filters
- Offline saved companies
- Service worker updates
- Installation behaviour on supported browsers

### Responsive tests

Test all representative screen sizes.

Check for:

- Overflow
- Clipped content
- Overlapping controls
- Broken navigation
- Inaccessible buttons
- Unreadable text
- Broken modal layouts
- Mobile keyboard issues

### Search quality evaluation

Prepare a curated evaluation set using actual company records and realistic typing variations.

Measure whether the intended company appears:

- At rank 1
- Within the top 3 results
- Within the top 5 results

Include irrelevant queries to evaluate false-positive behaviour.

Tune the search engine based on these results.

Report measured outcomes rather than fabricated accuracy percentages.

---

## 30. Features that must not be included unnecessarily

Do not add:

- Login and registration
- Payment systems
- Admin dashboards
- Unrelated analytics charts
- Artificial company verification badges
- Unsupported company risk predictions
- Fabricated company ownership information
- Fake financial recommendations
- Fake live data
- Unnecessary social features
- Excessive navigation pages
- Nonfunctional decorative buttons

Every feature must have a clear product purpose.

---

## 31. Project structure

Use a modular, scalable, maintainable folder structure.

Organize the project into appropriate directories for:

- Application pages
- Reusable components
- Search engine
- Dataset processing
- Company data types
- State management
- Hooks
- Utilities
- Design tokens
- Animation components
- 3D scenes
- AI assistant
- Guide and onboarding
- PWA configuration
- Tests
- Serverless API functions
- Public assets

Use strongly typed interfaces.

Avoid placing the entire application in a single large component.

Avoid unnecessary dependencies and overengineering.

---

## 32. Deployment requirements

Prepare the project for free public deployment.

Prefer Vercel or Netlify.

Provide:

- Correct build configuration
- Production build scripts
- Hosting configuration
- SPA routing or deep-link support
- Secure environment-variable configuration
- Serverless AI endpoint configuration where applicable
- PWA asset configuration
- HTTPS compatibility

Include an `.env.example` file without real secrets.

Ensure the application works when deployed without an AI API key by using the local fallback.

If deployment tools or account access are unavailable, provide complete deployment instructions.

Do not claim the application is deployed unless an actual public deployment has been completed and verified.

---

## 33. Documentation requirements

Create a professional README containing:

1. Project overview
2. Original problem statement
3. Implemented mandatory requirements
4. Additional features
5. Technology stack
6. Architecture overview
7. Dataset explanation
8. Search algorithm explanation
9. Relevance ranking strategy
10. AI assistant architecture
11. PWA implementation
12. Design philosophy
13. Accessibility considerations
14. Local installation instructions
15. Environment variable setup
16. Testing instructions
17. Deployment instructions
18. Known limitations
19. Measured performance and search-quality results, when available

Also create a concise design decision document explaining why the major product and technical decisions were made.

The documentation should help me understand the implementation and explain it confidently during a potential interview.

---

## 34. Feature priority and implementation discipline

All requested features must be addressed.

Implement them in a dependency-aware order.

### Phase 1 — Mandatory foundation

- Dataset inspection and processing
- Application architecture
- Search engine
- Fuzzy matching
- Former-name search
- Company-number search
- State and status filters
- Result differentiation
- Edge-case handling
- Responsive foundation

### Phase 2 — Professional visual system

- Approved pastel-blue theme
- Glassmorphism
- Typography
- Navigation
- Landing page
- Results workspace
- Company details
- Background blur
- Responsive layouts

### Phase 3 — Advanced visual experience

- Animated aurora wallpaper
- Interactive 3D model
- Cinematic transitions
- Micro-interactions
- Optimized mobile visual experience

### Phase 4 — Product differentiators

- Explainable search
- Natural language search
- Company comparison
- Saved companies
- Recent searches
- Shareable links
- Discover AI
- Discover Guide
- Optional guided tour

### Phase 5 — PWA and reliability

- Manifest
- Service worker
- Offline caching
- Installability
- Update management
- AI fallback
- Performance optimization
- Accessibility

### Phase 6 — Testing and deployment

- Unit tests
- Integration tests
- End-to-end tests
- Responsive verification
- Search quality evaluation
- PWA verification
- Production build
- Deployment preparation
- Documentation

Do not stop after completing the landing page.

Do not omit later phases because the visual prototype appears impressive.

Do not leave core functionality as placeholders.

---

## 35. Final acceptance criteria

The application is complete only when:

- All original FileSure requirements are implemented.
- The entire uploaded company dataset is searchable.
- Typo-tolerant search works reliably.
- Former-name search works.
- Company-number search works.
- State and status filters work.
- Similar companies can be distinguished.
- Empty, wrong, and very long queries are handled.
- The approved pastel-blue theme is consistently implemented.
- The interface is visually exceptional and professional.
- The background wallpaper is continuously animated under normal motion settings.
- The interactive 3D model is implemented with graceful fallbacks.
- Background blur works for appropriate overlays.
- Discover AI is functional with a reliable local fallback.
- Discover Guide is functional and compact.
- The guided tour is optional and usable.
- Company comparison works.
- Saved companies and recent searches persist.
- The application is fully responsive.
- PWA manifest and service worker are configured.
- Offline core search works after initial caching.
- Installation is supported where the browser permits it.
- Accessibility requirements are addressed.
- The application builds successfully.
- Deployment configuration is complete.
- Documentation is complete.
- No essential buttons are nonfunctional.
- No fabricated company data is displayed.

---

## 36. Instructions for your first response and execution

First, inspect the uploaded CSV and understand the complete project specification.

Then provide a concise implementation plan covering:

- Dataset findings
- Proposed architecture
- Search strategy
- Design system
- Application sections
- Feature dependencies
- PWA strategy
- AI integration strategy
- Testing strategy

After presenting this plan, proceed with implementation.

Do not stop at brainstorming or provide only another project proposal.

If you have access to a coding workspace, create the actual project files, install dependencies, implement the application, run the development server, and execute available tests.

If you are operating in a chat-only environment, provide complete project files in manageable, logically ordered implementation batches. Clearly track completed and remaining files. Do not truncate essential code or replace it with pseudocode.

Make reasonable engineering decisions independently.

Ask clarification questions only when a genuinely essential requirement cannot be inferred.

If an external service, API key, deployment account, or runtime capability is unavailable, implement a functional fallback and clearly document the limitation.

Do not claim to have executed commands, tested functionality, generated files, or deployed the website unless those actions were actually performed.

Maintain a requirement checklist throughout development.

At the end, provide a requirement-by-requirement verification report showing:

- Implemented
- Tested
- Not yet verified
- Blocked by external dependency

Do not hide incomplete features or known issues.

## Final objective

Build FileSure Discover as an exceptional, intelligent, animated, visually immersive, accessible, responsive, installable, offline-capable company discovery Progressive Web App.

It must satisfy every original FileSure assessment requirement while demonstrating thoughtful additional innovation through interactive 3D, explainable search, natural language discovery, company comparison, Discover AI, and Discover Guide.

The final product should look like a professionally engineered corporate intelligence platform, not a student assignment or a generic AI-generated website.

Prioritize functionality, accuracy, usability, and reliability while delivering a memorable visual experience.

Begin by inspecting the uploaded CSV and proceed with the complete implementation.</WritingBlock>

---

# What this prompt covers

<card gap={2}>
  {#each [{n:"Original FileSure task",i:"clipboard-check"},{n:"Intelligent fuzzy search and ranking",i:"search"},{n:"Approved pastel-blue colour palette",i:"palette"},{n:"Premium glassmorphism",i:"layers"},{n:"Continuously animated wallpaper",i:"waves"},{n:"Interactive 3D model",i:"box"},{n:"Discover AI assistant",i:"brain"},{n:"Discover Guide and interactive tour",i:"compass"},{n:"Background blur and cinematic transitions",i:"scan"},{n:"Company comparison and identity history",i:"columns-2"},{n:"Saved companies and recent searches",i:"bookmark"},{n:"Fully responsive design",i:"smartphone"},{n:"Installable PWA and offline search",i:"wifi-off"},{n:"Security and accessibility",i:"shield-check"},{n:"Testing and performance optimization",i:"gauge"},{n:"Deployment and documentation",i:"rocket"}] as f}
    <row align="center">
      <icon name={f.i} color="secondary" size="lg"/>
      <text>{f.n}</text>
      <spacer/>
      <icon name="check-circle-filled" color="success"/>
    </row>
  {/each}
</card>

# How Discover Guide will look

{@body const steps=[{t:"Find a company",d:"Enter a company name, former name or company number. Don't worry about minor spelling mistakes.",i:"search"},{t:"Refine your results",d:"Choose a state and company status to narrow down your results.",i:"sliders-horizontal"},{t:"Explore company details",d:"Select a company to discover its available registered information.",i:"building-2"},{t:"Compare companies",d:"Select two or three similar companies and explore their differences.",i:"columns-2"},{t:"Ask Discover AI",d:"Search conversationally or ask for help understanding company information.",i:"sparkles"},{t:"Save and install",d:"Bookmark companies or install Discover for convenient offline access.",i:"download"}]}
{@body const [step,setStep]=DIL.useState(0)}
{@body const [guide,setGuide]=DIL.useState(true)}
<box background="#EDF2FB" theme="light" border radius="2xl" padding={4} gap={3}>
  {#if guide}
    <row align="center">
      <box background="#CCDBFD" radius="lg" size="40px" align="center" justify="center">
        <icon name="compass" color="#243B68" size="2xl"/>
      </box>
      <col gap={0}>
        <title size="lg" color="#172745">Discover Guide</title>
        <caption>A quick introduction</caption>
      </col>
      <spacer/>
      <pressable onClick={()=>setGuide(false)}><icon name="x" color="#172745"/></pressable>
    </row>
    <row gap={1}>
      {#each steps as s,i}
        <box flex={1} height="4px" radius="full" background={i<=step?"#769BEB":"#D7E3FC"}/>
      {/each}
    </row>
    <box align="center" padding={4} gap={3}>
      <box size="92px" background="#D7E3FC" border={{size:2,color:"#FFFFFF"}} radius="2xl" align="center" justify="center">
        <icon name={steps[step].i} size="3xl" color="#4267A9"/>
      </box>
      <caption>STEP {step+1} OF {steps.length}</caption>
      <title size="xl" color="#172745" textAlign="center">{steps[step].t}</title>
      <text textAlign="center" color="#435674">{steps[step].d}</text>
    </box>
    <row align="center">
      <button variant="ghost" color="secondary" onClick={()=>setGuide(false)}>Skip guide</button>
      <spacer/>
      <button variant="outline" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Back</button>
      <pressable background="#ABC4FF" radius="lg" padding={{x:4,y:2}} onClick={()=>step===steps.length-1?setGuide(false):setStep(s=>s+1)}>
        <row align="center">
          <text weight="medium" color="#172745">{step===steps.length-1?"Finish":"Next"}</text>
          <icon name={step===steps.length-1?"check":"arrow-right"} color="#172745" size="sm"/>
        </row>
      </pressable>
    </row>
  {:else}
    <box align="center" padding={4} gap={3}>
      <icon name="compass" size="3xl" color="#4267A9"/>
      <title color="#172745">Need a little help?</title>
      <button variant="outline" onClick={()=>{setStep(0);setGuide(true)}}>Open Discover Guide</button>
    </box>
  {/if}
</box>
<caption>Interactive concept — click Next, Back, Skip or Finish to experience the proposed guide.</caption>

# My recommendation for using this prompt

This is a substantial project specification, so I would recommend using **Claude Code or a coding-enabled Claude workspace** rather than relying entirely on a normal chat to generate thousands of lines of code.

Follow this sequence:

1. Upload the original `companies.csv`.
2. Paste the complete master prompt.
3. Review Claude's initial architecture and dataset analysis.
4. Let it implement the project in phases.
5. Verify each phase before moving forward.
6. Run the application locally and test its actual functionality.
7. Deploy only after verifying the mandatory requirements.

**One important consideration:** I have intentionally specified that the application must work without an external AI API key and without WebGL. This ensures that the judges can still evaluate the complete core search experience even if the AI service fails or their device cannot render the 3D scene.

The prompt is comprehensive, but it is an implementation specification—not a guarantee that Claude will correctly implement every feature in a single response. We should evaluate the generated application against the acceptance criteria before submission.

---

## You

after pastinf this prompt i want to ask you is this prompt cover all the rewuired task solution&#x20;

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next
- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

---

## ChatGPT

**Yes, Ayush. The master prompt covers all eight mandatory requirements of the FileSure task.** I have cross-checked each requirement against the 36 sections of our prompt.

## 1. Requirement-by-requirement verification

| FileSure's requirement | Our proposed solution | Prompt section | Coverage |
|---|---|---|---|
| Find companies by name, old name or company number, even with spelling mistakes | Hybrid fuzzy search, query normalization, abbreviation handling and relevance ranking | 13, 14 | <icon name="check-circle-filled" color="success"/> Complete |
| Show enough to tell two similar companies apart | Detailed result cards, unique company numbers, incorporation dates, capital and company comparison | 15, 16, 17 | <icon name="check-circle-filled" color="success"/> Complete |
| Filter by state and status | Individual and combined filters, editable filter chips and reset functionality | 14, 15 | <icon name="check-circle-filled" color="success"/> Complete |
| Make it clear when nothing matches and what to try next | Dedicated no-results states, spelling suggestions, alternative searches and clear-filter actions | 22 | <icon name="check-circle-filled" color="success"/> Complete |
| Clear and pleasant to use for first-time visitors without instructions | Search-first interface, example queries, intuitive navigation and optional Discover Guide | 12, 19, 26 | <icon name="check-circle-filled" color="success"/> Complete |
| Layout, typography, spacing and colour | Approved pastel-blue palette, professional typography, glassmorphism and consistent design system | 7, 8, 25 | <icon name="check-circle-filled" color="success"/> Complete |
| Looks and works on phones and laptops | Dedicated mobile, tablet and desktop layouts, responsive testing from 320px to 1920px | 24 | <icon name="check-circle-filled" color="success"/> Complete |
| Handles empty, wrong or very long inputs | Dedicated edge-case handling, input validation, helpful feedback and recovery actions | 22, 29 | <icon name="check-circle-filled" color="success"/> Complete |

<card gap={2}>
  <caption>Mandatory task coverage in the prompt</caption>
  <row align="end">
    <title size="3xl" color="success" tabularNums={true}>100%</title>
    <spacer/>
    <text color="success" weight="medium">8/8 requirements covered</text>
  </row>
  <box height="10px" background="#26966C" radius="full"/>
  <caption>This measures specification coverage, not the quality of the implemented application.</caption>
</card>

## 2. Additional requirements beyond the original task

Our prompt also includes several features that could differentiate your submission from other applicants.

| Additional feature | Included |
|---|---|
| Interactive, search-responsive 3D model | <icon name="check-circle-filled" color="success"/> |
| Continuously animated aurora wallpaper | <icon name="check-circle-filled" color="success"/> |
| Approved pastel-blue theme | <icon name="check-circle-filled" color="success"/> |
| Premium glassmorphism | <icon name="check-circle-filled" color="success"/> |
| Cinematic background blur | <icon name="check-circle-filled" color="success"/> |
| Discover AI assistant | <icon name="check-circle-filled" color="success"/> |
| Floating Discover Guide | <icon name="check-circle-filled" color="success"/> |
| Interactive step-by-step guided tour | <icon name="check-circle-filled" color="success"/> |
| Natural language search | <icon name="check-circle-filled" color="success"/> |
| Explainable search results | <icon name="check-circle-filled" color="success"/> |
| Side-by-side company comparison | <icon name="check-circle-filled" color="success"/> |
| Company name history | <icon name="check-circle-filled" color="success"/> |
| Saved companies | <icon name="check-circle-filled" color="success"/> |
| Recent searches | <icon name="check-circle-filled" color="success"/> |
| Light and dark modes | <icon name="check-circle-filled" color="success"/> |
| Installable PWA | <icon name="check-circle-filled" color="success"/> |
| Offline search functionality | <icon name="check-circle-filled" color="success"/> |
| Free public deployment | <icon name="check-circle-filled" color="success"/> |
| Accessibility and performance optimization | <icon name="check-circle-filled" color="success"/> |
| Testing and documentation | <icon name="check-circle-filled" color="success"/> |

## 3. My evaluation of the master prompt

<card gap={3}>
  {#each [{n:"Original task coverage",v:10},{n:"Technical specification",v:9.8},{n:"UI/UX specification",v:9.8},{n:"Innovation and creativity",v:9.5},{n:"Responsive design specification",v:10},{n:"PWA specification",v:10},{n:"Edge-case handling",v:10},{n:"Implementation feasibility",v:8.5},{n:"Testing and reliability",v:9.8}] as r}
    <box gap={1}>
      <row>
        <text size="sm">{r.n}</text>
        <spacer/>
        **{r.v}/10**
      </row>
      <box height="7px" radius="full" background="surface-tertiary">
        <box height="7px" radius="full" background="#7398DF" width={`${r.v*10}%`}/>
      </box>
    </box>
  {/each}
  <divider/>
  <row align="center">
    **Overall prompt rating**
    <spacer/>
    <title size="2xl" color="success">9.7/10</title>
  </row>
  <caption>Subjective assessment of the prompt, not a prediction of the judges' score.</caption>
</card>

## 4. One additional instruction to send Claude

Although the master prompt already contains acceptance criteria, I recommend pasting this short follow-up instruction to reinforce the priority of FileSure's original task.

<WritingBlock id="83624" variant="standard">**IMPORTANT — NON-NEGOTIABLE TASK REQUIREMENTS**

Before proceeding with implementation, ensure that the following eight original FileSure evaluation criteria receive the highest priority:

1. Find companies by name, old name or company number, even with spelling mistakes.
2. Display sufficient information to distinguish similar companies.
3. Provide fully functional state and status filters.
4. Clearly communicate when no companies match and suggest useful next actions.
5. Ensure first-time users can understand and use the application without instructions.
6. Maintain exceptional layout, typography, spacing and colour consistency.
7. Ensure excellent functionality and appearance on both mobile phones and laptops.
8. Professionally handle empty, incorrect and excessively long search inputs.

All additional features, including interactive 3D models, AI assistance, animated backgrounds, glassmorphism, Discover Guide and cinematic transitions, must enhance these requirements rather than compromise them.

Do not sacrifice search accuracy, usability, accessibility, responsiveness, performance or PWA functionality for visual effects.

Before declaring the project complete, individually test all eight mandatory requirements using actual records from the uploaded CSV and provide a verification report with supporting evidence.

Do not mark any requirement as completed unless its implementation has been verified.</WritingBlock>

## 5. The only concern I have

Our project is significantly more ambitious than the original task. That creates an opportunity to stand out, but also introduces implementation complexity.

For example, if the judges encounter an impressive 3D animation but cannot find a company with a spelling mistake, the application has failed its primary purpose.

Therefore, our priority should always be:

<box border radius="xl" padding={3} gap={1}>
  {#each [{t:"Search accuracy",s:"Core business problem"},{t:"Intuitive user experience",s:"First-time usability"},{t:"Responsive design and PWA",s:"Reliability across devices"},{t:"Professional visual design",s:"Typography, colour and layout"},{t:"AI and additional features",s:"Competitive differentiation"},{t:"3D models and animations",s:"Memorable visual experience"}] as p,i}
    <row align="center" gap={3}>
      <box background="#E2EAFC" radius="md" size="32px" align="center" justify="center" theme="light">
        <text color="#243B68" weight="semibold">{i+1}</text>
      </box>
      <col flex={1} gap={0}>
        **{p.t}**
        <caption>{p.s}</caption>
      </col>
    </row>
    {#if i!==5}
      <box padding={{x:3}}>
        <icon name="arrow-down" color="tertiary" size="sm"/>
      </box>
    {/if}
  {/each}
</box>

**Final verdict:** You do not need to rewrite the master prompt. It covers the complete original task, your additional requirements and all our proposed features. You can proceed with Claude's implementation. Our next major responsibility will be verifying that the actual application delivers everything specified in the prompt.
