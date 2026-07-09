# **Technical Architecture and Design Blueprint for a Collegiate Football Recruiting CRM**

## **Executive Architectural Framework and Recruiting Lifecycle**

Collegiate athletic departments rely on centralized customer relationship management (CRM) platforms to streamline the complex, highly regulated operations of talent acquisition, compliance verification, and roster management1. For smaller colleges competing in the National Association of Intercollegiate Athletics (NAIA), the software requirements diverge significantly from those of larger NCAA institutions2. While NCAA recruiting is strictly bound by highly structured recruiting calendars, quiet periods, and extensive bureaucratic administrative staff, NAIA programs operate under highly flexible, year-round recruiting rules that prioritize direct relationship building and flexible campus trials5.  
This regulatory environment demands a custom-built CRM architecture that combines continuous omnichannel communication tools with complex automated academic compliance engines, international credential evaluation trackers, visa processing pipelines, and multi-layered scholarship equivalency modeling8. By transitioning from fragmented, manual spreadsheets to a unified, database-driven platform, small-college programs can maximize international sourcing efficiency, satisfy institutional reporting duties, and maintain strict compliance standards1.  
The recruiting workflow is conceptualized as a multi-stage funnel, transitioning a prospect from initial lead generation to matriculation and roster registration14. The platform must support specific modules corresponding to each stage of this lifecycle while providing real-time data visibility across the coaching staff, the athletic director, the compliance coordinator, and the university registrar1.

| Recruiting Phase | Core CRM Module | Primary Data & Operations | Key Compliance & Regulatory Checkpoints |
| :---- | :---- | :---- | :---- |
| **Sourcing & Intake** | Ingestion & Video Parser16. | Ingest profiles from international pipelines, bulk uploads, and direct public web questionnaires1. | Verify initial high school graduation timelines and amateurism disclosures10. |
| **Engagement** | Omnichannel Communication Engine20. | Synchronize bidirectional emails, automated text drip campaigns, and structured WhatsApp Business API threads15. | Log all communication touchpoints for administrative oversight and quality control1. |
| **Evaluation** | Tryout & Calendar Manager5. | Coordinate campus visits, off-campus evaluations, and structured two-day physical tryouts5. | Enforce the two-day tryout limit, on-campus health waivers, and physical testing standards5. |
| **Compliance** | NAIA Eligibility Engine10. | Run automated transcript evaluations, GPA calculations, and transfer credit mapping10. | Apply initial GPA rules, institutional repeat-course policies, and progress-toward-degree milestones26. |
| **International** | Credential & Visa Pipeline8. | Track InCred evaluations, certified translations, SEVIS registration, and F-1 visa interviews8. | Match InCred requirements by country, log I-901 payments, and enforce 30-day entry limits8. |
| **Financials** | Roster & Scholarship Matrix2. | Model varsity scholarship equivalencies and programmatically segment junior varsity rosters2. | Enforce the strict 24.00 full-tuition varsity scholarship equivalency cap2. |
| **Affiliation** | Alumni & Retention Module1. | Track student-athlete retention, post-graduation milestones, and ongoing donor/alumni relations1. | Record long-term program outcomes and facilitate ongoing institutional support1. |

## **Sourcing, Intake, and International Pipeline Integration**

An effective collegiate football recruiting CRM must manage a diverse pipeline of domestic and international talent18. In the sport of American football, international sourcing has expanded rapidly, with programs heavily recruiting prospects through specialized global agencies, preparatory schools, and structured high-school-equivalent programs across Europe, Australia, and West Africa18.

### **Specialized International Sourcing Pathways**

The CRM's ingestion engine must integrate with key pipelines to capture elite prospects early in their high school careers18. Premier Players International (PPI) Recruits, operating primarily out of Frankfurt, Germany, serves as a primary source for European defensive and offensive linemen through its structured showcases and regional recruiting tours18. Similarly, Gridiron Imports focuses on placing international players directly into US boarding preparatory schools and junior colleges to ease their transition into the domestic game18.  
Other specialized programs, such as the NFL Academy in London and ProKick Australia—which dominates the punting pipeline—provide highly structured talent data that must be programmatically imported into the platform34.  
To manage these inputs, the CRM must feature a dynamic data integration layer1. This layer must process:

* Structured bulk uploads via CSV and JSON formats to ingest prospect lists from foreign showcase camps1.  
* Bidirectional REST APIs to synchronize active profiles with platforms like the National Credential Evaluation and Scouting Association (NCSA)39.  
* Public-facing Web Questionnaire URLs that generate unique tracking links, allowing coaches to embed specific forms in email signatures, social media profiles, and athletic web pages16.

### **Highlight Video Parsing and Technical Standards**

Because physical scouting trips to other continents are financially prohibitive for smaller athletic budgets, video evaluation is the primary scouting mechanism17. The CRM must feature a dedicated video evaluation dashboard that allows coaches to evaluate prospective athletes, categorize them by positional skill metrics, and verify tape authenticity16.  
To prevent administrative confusion, the video intake system must require prospects to tag submissions based on standardized evaluation standards17. The metadata model must enforce parameters confirming that highlight reels are filmed from a high, unobstructed stadium-level angle, occur on a clearly lined football field, and include a visual target identifier (such as a highlighted arrow or spotlight circle) only at the start of the play to pinpoint the prospect without blocking the view of their physical technique17.

## **Omnichannel Communication and CRM Core Workflows**

The foundation of a high-affinity recruiting system is consistent, personal communication12. The CRM must consolidate historically fragmented communication channels—including phone logs, personal email threads, SMS, and direct messaging on social media platforms—into a unified interaction timeline12.

### **Unified Messaging and Automation**

The system must feature a unified messaging inbox that allows coaching staffs to transition between different messaging types while maintaining context21. Rather than forcing recruiters to rely on personal mobile devices, the CRM must route all communications through institutional phone lines, SMTP servers, and corporate short-message gateways, ensuring complete transparency and administrative continuity20.  
To streamline outreach, the CRM should support email client plugins (such as Gmail or Outlook sidebars) that automatically log sent and received messages directly to the corresponding recruit’s profile1.  
Furthermore, the communication engine must support:

* **Customizable Touchpoint Templates:** Pre-designed templates for emails, texts, and messaging apps to maintain consistent branding and communication standards20.  
* **Segmented Drip Sequences:** Automated messaging chains scheduled to trigger based on specific recruitment milestones, such as registering with the NAIA Eligibility Center15.  
* **Alumni Tracking and Post-Graduation Engagement:** A dedicated module to transition active student-athletes into an alumni database, allowing the institution to document professional accomplishments, career placement, and fundraising campaigns1.

### **WhatsApp Business API Technical Architecture**

In international recruiting, standard SMS messaging is often unreliable or cost-prohibitive21. The CRM must integrate with the WhatsApp Business API (using Meta’s Cloud API) to engage international prospects on their primary messaging channel15. This integration requires a robust, secure webhook-based receiver to handle bidirectional messaging, read receipts, template approvals, and interactive quick-reply buttons in real time44.  
To maintain optimal system performance under heavy messaging volumes, the webhook receiver must process payloads asynchronously46. When an incoming WhatsApp message payload is received, the system must validate its authenticity, return an immediate HTTP 200 OK response to Meta to prevent timeout retries, and push the raw JSON payload to an asynchronous processing queue46.

JSON  
{  
  "object": "whatsapp\_business\_account",  
  "entry": \[  
    {  
      "id": "WABA\_ID\_998877",  
      "changes": \[  
        {  
          "value": {  
            "messaging\_product": "whatsapp",  
            "metadata": {  
              "display\_phone\_number": "18165958390",  
              "phone\_number\_id": "PN\_ID\_554433"  
            },  
            "contacts": \[  
              {  
                "profile": {  
                  "name": "Klaus Schmidt"  
                },  
                "wa\_id": "491701234567"  
              }  
            \],  
            "messages": \[  
              {  
                "from": "491701234567",  
                "id": "wamid.HBgLNDkxNzAxMjM0NTY3FQIAERgE...",  
                "timestamp": "1711891200",  
                "text": {  
                  "body": "I have completed my InCred registration. Here is my application number."  
                },  
                "type": "text"  
              }  
            \]  
          },  
          "field": "messages"  
        }  
      \]  
    }  
  \]  
}

The background worker must parse this JSON payload, extract the sender’s phone number (491701234567), match it against the database to locate the recruit's profile, append the message text to the interaction timeline, and trigger any configured workflow alerts for the assigned position coach15.

## **The NAIA Eligibility and On-Campus Compliance Engine**

Collegiate athletic programs must operate with strict adherence to the regulatory guidelines of their governing athletic associations1. For a custom-built CRM, this requires a programmatic rules engine that automatically evaluates incoming academic transcripts against the specific bylaws of the NAIA10.

### **Initial Eligibility Pipelines**

The initial eligibility module must automatically evaluate high school transcripts to project a recruit’s qualification status10. Under current regulations, the NAIA provides a direct, single-criterion pathway for initial academic eligibility27.  
The system must evaluate prospective student-athletes using the following decision paths:

* **GPA-Only Pathway:** If a high school graduate achieves a cumulative GPA of 2.30 or higher on a standard 4.00 scale, the CRM must flag them as an immediate academic qualifier, bypass further standard testing checks, and queue them for final transcript verification27.  
* **Multi-Criteria Backup Pathway:** If the cumulative high school GPA falls between 2.00 and 2.29, the system must verify whether the recruit satisfies at least two of the three traditional eligibility criteria27:  
  1. An overall high school cumulative GPA of 2.00 or higher on a 4.00 scale10.  
  2. A class rank within the top 50% of their high school graduating class27.  
  3. A minimum standardized test score of 18 on the ACT or 970 on the SAT (critical reading and math combined)27.  
* **Alternative Dual-Enrollment Pathway:** If a recruit cannot obtain a standardized test score or their high school does not provide class rankings, the system must track alternative qualification pathways27. For recruits with GPAs between 2.00 and 2.30, the system must verify if they have completed a minimum of 9 dual-enrollment college credits with a grade of "C" or higher27.

The system must support early academic certifications for high-achieving recruits prior to high school graduation, applying elevated academic standards48.

| Graduation Status Window | Standardized Test Status | Required Cumulative GPA | Projected Eligibility Outcome |
| :---- | :---- | :---- | :---- |
| **Junior Year Complete** | No Standardized Test Score Submitted48. | ![][image1] on a 4.00 scale48. | Early Qualifier Status Approved48. |
| **Junior Year Complete** | Qualifying Score Submitted (![][image2] ACT / ![][image3] SAT)27. | ![][image1] on a 4.00 scale48. | Early Qualifier Status Approved48. |
| **Senior Mid-Year Complete** | No Standardized Test Score Submitted48. | ![][image1] on a 4.00 scale48. | Mid-Year Qualifier Status Approved48. |
| **Senior Mid-Year Complete** | Qualifying Score Submitted (![][image2] ACT / ![][image3] SAT)27. | ![][image1] on a 4.00 scale48. | Mid-Year Qualifier Status Approved48. |
| **Final Post-Graduation** | No Standardized Test Score / Class Rank Evaluated27. | ![][image1] on a 4.00 scale27. | Standard Initial Qualifier Approved27. |
| **Final Post-Graduation** | SAT/ACT Score or Class Rank Verified27. | ![][image1] on a 4.00 scale10. | Qualifier Approved via Multi-Criteria Check27. |

### **The Institutional Repeat-Course Translation Layer**

A critical regulatory update in collegiate compliance is NAIA Bylaw Amendment 25-B-08 (effective May 1, 2026\)26. This amendment eliminates the NAIA’s centralized definition and regulation of repeated coursework26. Instead, the NAIA defers entirely to each member institution’s local transcript and registrar policies to determine how repeated courses impact academic status, credit hours earned, and GPA calculation26.  
This shift requires the compliance module to feature a highly customizable institutional translation layer26. Rather than hardcoding standard calculation rules, the CRM’s academic parser must allow compliance administrators to configure rules that match their university registrar’s specific transcript practices26.  
The system must apply these configured rules to several essential NAIA calculations:

* **The 12-Hour Enrollment Rule:** The student must be enrolled in at least 12 institutional credit hours in their current semester26. The system must evaluate if repeated courses count toward this 12-hour limit based on local registrar policies26.  
* **The 24/36-Hour Progress Rule:** Transfer and continuing student-athletes must have successfully accumulated a minimum of 24 credit hours over their two most recent full-time semesters10. The CRM must check if repeated courses earn institutional credit on the student’s transcript10. If a repeated course is marked as earning no credit under local rules, the system must exclude those hours from the 24-hour calculation26.  
* **The Cumulative GPA Progress Rule:** Student-athletes must maintain minimum GPA thresholds to compete across successive seasons10. The system must configure whether repeated courses leverage grade replacement (wiping out the previous low grade) or grade averaging (combining all attempts) to project the cumulative GPA26.

### **Ongoing Academic Progress and Transfer Rules**

For continuing and transfer student-athletes, the CRM must continuously monitor academic progress to prevent sudden eligibility lapses10. The system must implement tracking algorithms for season-to-season progress rules, including28:

* **Second Season of Competition:** Confirming the student has earned at least 24 cumulative institutional credit hours and satisfies the 24-Hour Progress Rule28.  
* **Third Season of Competition:** Confirming the student has earned at least 48 cumulative institutional credit hours and maintains a cumulative GPA of 2.00 or higher28.  
* **Fourth Season of Competition:** Confirming the student has earned at least 72 cumulative credit hours, holds a minimum 2.00 GPA, and has completed at least 48 credit hours directly applicable to their declared major or general education requirements28.

For transfer student-athletes, the CRM must also track the NAIA's 16-week residency requirement28. If a recruit transfers from a four-year institution, they must complete a 16-calendar-week residency period before becoming eligible to compete, unless their former institution provides a signed written release28. The CRM must calculate this 16-week window from the first day of class enrollment and flag the transfer student as "Residency Pending" or "Released" based on document uploads28.

## **International Credential Evaluation and Visa Tracking Engine**

International prospects must complete two parallel, highly structured pipelines before they can enroll and play: athletic credential evaluation via InCred and foreign student visa processing via the US Department of Homeland Security8. The CRM must track both pipelines to prevent late-summer document bottlenecks30.

### **InCred Workflow and Credential Mapping**

The NAIA requires all international student-athletes with non-US transcripts to complete a formal credential evaluation through InCred30. The CRM's compliance module must track this status, requiring coaches to retrieve the recruit’s 7-digit Eligibility Center ID (ECID\#) and InCred Application Number to link records across platforms8.  
The system must log the specific InCred evaluation tier selected by the recruit to verify that the assessment aligns with their academic background and the university registrar's requirements8.

| Evaluation Tier | Individual Fee | Targeted Recruiting Type | Key Deliverables & CRM Validation |
| :---- | :---- | :---- | :---- |
| **Basic High School Evaluation** | $95 USD8. | Recruits who have only attended secondary schools outside the United States8. | Verifies high school graduation, provides grade conversion, and compares credentials to US diploma levels8. |
| **Course-by-Course Evaluation** | $190 USD8. | Recruits with post-secondary enrollment outside the US or those seeking transfer credits8. | Detailed course listings, equivalent US credits, grade conversions, and cumulative GPA calculations8. |
| **HS Comparability Report** | $75 USD8. | Recruits who have completed at least two full-time semesters at a US-based post-secondary institution8. | Confirms high school comparability to US standards; does not recalculate secondary GPA8. |
| **Certified Copy Add-On** | $20 USD53. | Optional addition across all evaluation types53. | Delivers verified, certified physical or electronic copies of academic credentials to the school53. |

The CRM must monitor document translation tasks, verifying that all uploaded foreign transcripts are paired with literal, word-for-word English translations30.  
Additionally, because InCred enforces strict fraud detection policies—immediately halting evaluations if document tampering is suspected—the CRM must feature a "Document Quality Control" queue25. This allows compliance staff to pre-verify document uploads, ensure secure electronic delivery directly from the issuing institution, and document certified transcript histories8.

### **US Student Visa (F-1) Tracking Pipeline**

Once a recruit is academically admitted and their athletic scholarship is finalized, the CRM must transition the prospect into an active visa tracking pipeline29. This pipeline tracks interactions between the student-athlete, the university's Designated School Official (DSO), the Student and Exchange Visitor Information System (SEVIS), and the US consulate9.  
The CRM must track each key step of this immigration sequence:

1. **SEVIS & I-20 Issuance:** The system tracks when the DSO enters the recruit’s biographical data and financial solvency details into the SEVIS database, generating the Form I-209. The DSO must print and sign the I-20, sending it to the student for their signature9.  
2. **SEVIS I-901 Fee Payment:** The system monitors and logs the mandatory payment of the $350 USD SEVIS fee at fmjfee.com, which must be completed before the consular interview29.  
3. **DS-160 Application:** The system tracks completion of the online Nonimmigrant Visa Application (Form DS-160) and stores the printed confirmation page and application barcode29.  
4. **Visa Interview Prep & Financial Solvency Verification:** The CRM calculates scheduled consulate appointment dates29. Because F-1 visas can be issued up to 365 days prior to the program start date, but entry is restricted to 30 days before classes begin, the system must trigger automated alerts to ensure the recruit schedules their interview within their country’s optimal processing window29.  
5. **Consular Document Checklist:** The CRM provides a document checklist for the recruit's interview, confirming they have their physical passport, signed Form I-20, SEVIS fee receipt, DS-160 confirmation, and proof of financial solvency (bank statements and scholarship letters) to satisfy the consular officer’s evaluation of financial resources and ties to their home country29.

## **Roster Management, Tryouts, and Financial Aid Matrix**

Managing an NAIA football roster requires a delicate balance of institutional enrollment targets, athletic aid allocations, and direct athletic tryouts2. Unlike NCAA programs that are restricted by strict evaluation calendars, NAIA coaches can conduct workouts and tryouts year-round5.

### **NAIA Tryout Controls**

NAIA regulations allow member institutions to host prospects on campus for a maximum of two days of tryouts5. The CRM’s tryout tracker must record:

* The start and end times of tryout sessions, enforcing a hard software block that prevents scheduling activities beyond the two-day limit5.  
* Detailed testing metrics, such as strength, speed, agility, and position-specific skills, allowing coaches to run on-field evaluations and compare prospects23.  
* Mandatory compliance uploads, including completed physical exams, medical waivers, and institutional liability releases, which must be signed and approved before a prospect is cleared to take the field10.

### **Scholarship Equivalency Matrix**

In NAIA football, athletic financial aid is capped at an equivalency limit of 24.00 full-tuition scholarships per school2. Because football rosters regularly exceed 100 players, coaching staffs must divide these 24 full-tuition units into partial awards (e.g., fractional scholarships of 0.25, 0.50, or 0.75) to distribute athletic aid across a larger group of varsity athletes2.  
The CRM must feature an active **Financial Aid Equivalency Modeler** to calculate and track these splits2. Let ![][image4] represent the total equivalency value of the varsity roster, calculated using the following formula:  
![][image5]  
Where:

* ![][image6] is the individual athletic aid awarded to student-athlete ![][image7].  
* ![][image8] is the standard full tuition cost of the institution for student-athlete ![][image7].  
* ![][image9] is the total number of varsity student-athletes receiving athletic aid.

The CRM must enforce a hard database constraint ensuring that:  
![][image10]  
If any proposed scholarship offer threatens to push ![][image4] beyond the 24.00 limit, the system must trigger an immediate compliance warning2.

### **Junior Varsity (JV) Roster Segmentation**

To drive institutional enrollment and bypass varsity scholarship limits, NAIA institutions frequently run Junior Varsity or reserve football programs3. The NAIA specifies that financial aid limits apply exclusively to varsity competition3. If a student-athlete is academically cleared and participates only in JV-level contests, their institutional aid does not count against the 24-equivalency limit3.  
The CRM must feature a robust **JV / Varsity Roster Segmenter**3. When a coach updates a student-athlete's roster designation to "Junior Varsity," the CRM's financial matrix must automatically remove that student's athletic aid from the active varsity equivalency calculation3. Conversely, if a JV player is promoted to a varsity game and participates in a single varsity play, the system must detect this roster change, calculate their eligibility impact, and add their aid back into the varsity equivalency equation to prevent compliance violations3.

### **The NAIA 24-Week Rule and Off-Day Tracking**

The CRM must feature an administrative dashboard to monitor daily athletic activities, specifically tracking the NAIA's 24-Week Rule and Off-Day Policy10. The NAIA limits a team's total practice and competition season to 24 weeks per academic year10.  
The CRM's calendar module must:

* Track and sum all active practice and competition weeks, highlighting scheduled practices, scrimmage dates, and official game weeks10.  
* Alert coaching and compliance staffs when a week contains athletic activity, programmatically adding it to the cumulative 24-week count10.  
* Enforce the mandatory weekly off-day policy, verifying that each calculated athletic week contains at least one designated off-day with zero organized team activity10.

## **Relational Database Schema Design**

A comprehensive recruiting CRM requires a relational database schema to support complex relationships between prospects, academic transcripts, credential evaluations, visa records, tryouts, and communication history1. The PostgreSQL database schema detailed below illustrates the relational structure, constraints, and tables required to support these operations.

SQL  
\-- PostgreSQL Schema Blueprint for NAIA Collegiate Football Recruiting CRM

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

\-- Define custom check constraints for roster segments and visa statuses  
CREATE TYPE roster\_segment\_type AS ENUM ('VARSITY', 'JV', 'RESERVE', 'ALUMNI');  
CREATE TYPE incred\_eval\_tier AS ENUM ('BASIC\_HS', 'COURSE\_BY\_COURSE', 'COMPARABILITY');  
CREATE TYPE incred\_status\_type AS ENUM ('REGISTERED', 'DOCS\_RECEIVED', 'IN\_REVIEW', 'COMPLETED', 'SUSPECTED\_FRAUD');  
CREATE TYPE visa\_status\_type AS ENUM ('PENDING', 'APPROVED', 'DENIED\_TIES', 'DENIED\_FINANCES', 'ADMIN\_PROCESSING');

\-- Table 1: Master Prospect Profile  
CREATE TABLE prospect (  
    id UUID PRIMARY KEY DEFAULT uuid\_generate\_v4(),  
    first\_name VARCHAR(100) NOT NULL,  
    last\_name VARCHAR(100) NOT NULL,  
    email VARCHAR(255) UNIQUE NOT NULL,  
    phone\_number VARCHAR(20) UNIQUE,  
    country\_citizenship VARCHAR(3) NOT NULL, \-- ISO 3166-1 alpha-3  
    ecid\_number VARCHAR(7) UNIQUE, \-- PlayNAIA ID  
    short\_list\_status BOOLEAN DEFAULT FALSE,  
    roster\_segment roster\_segment\_type DEFAULT 'VARSITY',  
    athletic\_aid NUMERIC(10, 2) DEFAULT 0.00,  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP,  
    updated\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);

\-- Table 2: Academic History  
CREATE TABLE academic\_history (  
    id UUID PRIMARY KEY DEFAULT uuid\_generate\_v4(),  
    prospect\_id UUID NOT NULL REFERENCES prospect(id) ON DELETE CASCADE,  
    institution\_name VARCHAR(255) NOT NULL,  
    institution\_type VARCHAR(20) CHECK (institution\_type IN ('SECONDARY', 'POST\_SECONDARY')),  
    cumulative\_gpa NUMERIC(3, 2) NOT NULL,  
    class\_rank\_percentile NUMERIC(5, 2),  
    repeat\_course\_policy VARCHAR(20) DEFAULT 'NONE' CHECK (repeat\_course\_policy IN ('REPLACED', 'AVERAGED', 'NONE')),  
    credits\_earned NUMERIC(5, 2) DEFAULT 0.00,  
    is\_transcript\_verified BOOLEAN DEFAULT FALSE,  
    updated\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);

\-- Table 3: InCred Evaluation Tracker  
CREATE TABLE incred\_tracker (  
    id UUID PRIMARY KEY DEFAULT uuid\_generate\_v4(),  
    prospect\_id UUID NOT NULL UNIQUE REFERENCES prospect(id) ON DELETE CASCADE,  
    incred\_app\_number VARCHAR(15) UNIQUE NOT NULL,  
    evaluation\_tier incred\_eval\_tier DEFAULT 'BASIC\_HS',  
    translation\_status VARCHAR(20) DEFAULT 'NOT\_REQUIRED' CHECK (translation\_status IN ('NOT\_REQUIRED', 'PENDING', 'VERIFIED\_LITERAL')),  
    incred\_status incred\_status\_type DEFAULT 'REGISTERED',  
    certified\_copy\_fee\_paid BOOLEAN DEFAULT FALSE,  
    completed\_at TIMESTAMP WITH TIME ZONE  
);

\-- Table 4: F-1 Student Visa and SEVIS Tracking Pipeline  
CREATE TABLE visa\_sevis\_tracker (  
    id UUID PRIMARY KEY DEFAULT uuid\_generate\_v4(),  
    prospect\_id UUID NOT NULL UNIQUE REFERENCES prospect(id) ON DELETE CASCADE,  
    sevis\_id VARCHAR(12) UNIQUE, \-- Begins with "N"  
    i20\_status VARCHAR(20) DEFAULT 'PENDING' CHECK (i20\_status IN ('PENDING', 'ISSUED\_DSO', 'SIGNED\_SENT', 'RECEIVED\_STUDENT')),  
    sevis\_i901\_fee\_paid BOOLEAN DEFAULT FALSE,  
    ds160\_submitted BOOLEAN DEFAULT FALSE,  
    visa\_interview\_date TIMESTAMP WITH TIME ZONE,  
    visa\_issuance\_status visa\_status\_type DEFAULT 'PENDING',  
    projected\_arrival\_date DATE,  
    updated\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);

\-- Table 5: Tryout Scheduler and Waiver Tracker  
CREATE TABLE tryout\_tracker (  
    id UUID PRIMARY KEY DEFAULT uuid\_generate\_v4(),  
    prospect\_id UUID NOT NULL REFERENCES prospect(id) ON DELETE CASCADE,  
    tryout\_start\_date TIMESTAMP WITH TIME ZONE NOT NULL,  
    tryout\_end\_date TIMESTAMP WITH TIME ZONE NOT NULL,  
    physical\_exam\_cleared BOOLEAN DEFAULT FALSE,  
    medical\_waiver\_signed BOOLEAN DEFAULT FALSE,  
    strength\_bench\_press\_reps INTEGER,  
    speed\_forty\_yard\_dash NUMERIC(4, 2),  
    agility\_cone\_drill NUMERIC(4, 2),  
    CONSTRAINT tryout\_duration\_check CHECK (tryout\_end\_date \>= tryout\_start\_date AND (tryout\_end\_date \- tryout\_start\_date) \<= INTERVAL '2 days')  
);

\-- Table 6: Unified Omnichannel Communication Log  
CREATE TABLE communication\_log (  
    id UUID PRIMARY KEY DEFAULT uuid\_generate\_v4(),  
    prospect\_id UUID NOT NULL REFERENCES prospect(id) ON DELETE CASCADE,  
    channel VARCHAR(20) CHECK (channel IN ('EMAIL', 'SMS', 'WHATSAPP', 'PHONE\_CALL', 'SOCIAL\_MEDIA')),  
    direction VARCHAR(10) CHECK (direction IN ('INBOUND', 'OUTBOUND')),  
    sender\_identifier VARCHAR(100) NOT NULL,  
    recipient\_identifier VARCHAR(100) NOT NULL,  
    message\_body TEXT NOT NULL,  
    whatsapp\_message\_id VARCHAR(255) UNIQUE, \-- Specific to WhatsApp Webhooks  
    sent\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);

## **Technical Conclusions and Actionable CRM Features**

To build a high-performance, compliant collegiate football recruiting CRM for an international-focused NAIA program, system developers must prioritize core features that align athletic recruitment with complex institutional regulations1. Building this system from scratch allows the institution to bypass the high licensing costs of generic platforms while designing targeted workflows for international athlete pipelines1.  
Developers should construct the system around the following central design standards:

1. **Relational Data Integration:** Build a unified relational database using PostgreSQL to link prospect profiles, academic records, and communication histories into a single source of truth1.  
2. **Flexible Repeat-Course Calculators:** Implement custom rules engines that can adapt GPA and progress-toward-degree calculations to the school’s registrar policies, satisfying NAIA Bylaw Amendment 25-B-0810.  
3. **Unified WhatsApp Webhook Receivers:** Configure an asynchronous queue to process incoming WhatsApp messages and status receipts, ensuring fast, reliable communication with international prospects across different time zones21.  
4. **Automatic PlayNAIA and InCred Trackers:** Create visual dashboards to trace the completion of credential evaluations, certified translations, and shortlist approvals, keeping coaching and compliance staffs aligned8.  
5. **US Student Visa Tracking:** Develop a step-by-step pipeline to monitor SEVIS registration, I-20 generation, and visa interview preparation, reducing administrative friction and helping recruits arrive safely on campus29.  
6. **Dynamic Scholarship Matrices:** Enforce hard database constraints to maintain the 24.00 varsity scholarship equivalency cap, while providing tools to segment junior varsity budgets and drive overall school enrollment2.

Integrating these functional modules into a single, cohesive system will help the athletic department recruit global talent efficiently, maintain compliance control, and ensure academic eligibility across every season of competition1.

#### **Works cited**

1. Front Rush | CRM Development for Data driven Sports Recruitment \- Net Solutions, [https://www.netsolutions.com/casestudy-frontrush/](https://www.netsolutions.com/casestudy-frontrush/)  
2. College Football Scholarships for All NCAA Divisions, [https://www.collegescholarships.org/scholarships/sports/football.htm](https://www.collegescholarships.org/scholarships/sports/football.htm)  
3. Learn all about the NAIA: /r/CFB visited their headquarters ahead of this Saturday's championship game \- Reddit, [https://www.reddit.com/r/CFB/comments/7k1pfr/learn\_all\_about\_the\_naia\_rcfb\_visited\_their/](https://www.reddit.com/r/CFB/comments/7k1pfr/learn_all_about_the_naia_rcfb_visited_their/)  
4. The NAIA: College Sports Outside the NCAA, [https://collegesportsauthority.com/naia-overview](https://collegesportsauthority.com/naia-overview)  
5. Recruiting \- NAIA, [https://www.naia.org/why-naia/recruiting](https://www.naia.org/why-naia/recruiting)  
6. NAIA vs NCAA: What's the Difference? \- NCSA, [https://www.ncsasports.org/recruiting/how-to-get-recruited/college-divisions/naia-vs-ncaa](https://www.ncsasports.org/recruiting/how-to-get-recruited/college-divisions/naia-vs-ncaa)  
7. CHAPTER 6: UNDERSTANDING NCAA AND OTHER RECRUITING RULES, [https://www.sportscholarshipsusa.com/en/understanding-ncaa-and-other-recruiting-rules/](https://www.sportscholarshipsusa.com/en/understanding-ncaa-and-other-recruiting-rules/)  
8. INTERNATIONAL STUDENTS · Custom Portal \- InCred, [https://www.incredevals.org/students/](https://www.incredevals.org/students/)  
9. Understanding Your I-20 and Visa | Coppin State University, [https://www.coppin.edu/understanding-your-i-20-and-visa](https://www.coppin.edu/understanding-your-i-20-and-visa)  
10. NAIA Eligibility Rules & Compliance Overview \- WinWon, [https://www.winwontech.com/naia-eligibility-rules](https://www.winwontech.com/naia-eligibility-rules)  
11. American Football \- ASM Sports, [https://www.asmsports.co/sports/american-football](https://www.asmsports.co/sports/american-football)  
12. Head Men's And Women's Tennis Coach Job \- Earlham College \- Richmond, IN (Hiring Now) \- Monster, [https://www.monster.com/job-openings/head-men-s-and-women-s-tennis-coach-richmond-in--6c0400d6-8254-4e16-9a97-c17910c4d267](https://www.monster.com/job-openings/head-men-s-and-women-s-tennis-coach-richmond-in--6c0400d6-8254-4e16-9a97-c17910c4d267)  
13. Page 20 | Top Workflow Management Software for Freelancers in 2026 \- Slashdot, [https://slashdot.org/software/workflow-management/f-freelance/?page=20](https://slashdot.org/software/workflow-management/f-freelance/?page=20)  
14. NAIA Eligibility: What Every Coach Needs to Know (and What Actually Wastes the Most Time) \- WinWon, [https://www.winwontech.com/post/naia-eligibility](https://www.winwontech.com/post/naia-eligibility)  
15. Whatsapp CRM Integration | Trusted Education CRM Software \- Sensation CRM, [https://sensationcrm.com/whatsapp-crm-integration/](https://sensationcrm.com/whatsapp-crm-integration/)  
16. ARMS COACH'S MANUAL \- Student-Athlete Compliance Software, [https://clients.armssoftware.com/ARMS/ARMS%20COACH%27S%20MANUAL\_updated.pdf](https://clients.armssoftware.com/ARMS/ARMS%20COACH%27S%20MANUAL_updated.pdf)  
17. Football Recruiting | ImRecruitable, [https://www.imrecruitable.com/football](https://www.imrecruitable.com/football)  
18. Europe the 'next frontier' in US college football recruiting | Taiwan News | Dec. 18, 2020 01:42, [https://www.taiwannews.com.tw/news/4080733](https://www.taiwannews.com.tw/news/4080733)  
19. Guide for the International Student-Athlete \- PlayNAIA, [https://play.mynaia.org/media/f04dhiia/naia\_ec\_guide\_international\_students.pdf](https://play.mynaia.org/media/f04dhiia/naia_ec_guide_international_students.pdf)  
20. Athletic Department Messaging Software | Team Communication \- WinWon, [https://www.winwontech.com/messaging](https://www.winwontech.com/messaging)  
21. Text Recruiting Software \- Text Message Candidate Engagement \- SmartRecruiters, [https://www.smartrecruiters.com/recruiting-software/text/](https://www.smartrecruiters.com/recruiting-software/text/)  
22. SMS & WhatsApp Recruiting \- Leonar, [https://www.leonar.app/features/whatsapp-recruiting/](https://www.leonar.app/features/whatsapp-recruiting/)  
23. NCAA Recruiting \- NCAA.org \- Official Athletics Website, [https://www.ncaa.org/eligibility-center/recruiting/](https://www.ncaa.org/eligibility-center/recruiting/)  
24. NAIA Eligibility Determination and Certification Guide \- PlayNAIA, [https://play.mynaia.org/media/u3ypjbw2/naia\_eligibilitycenter\_situationanalysis.pdf](https://play.mynaia.org/media/u3ypjbw2/naia_eligibilitycenter_situationanalysis.pdf)  
25. INSTITUTIONS · Custom Portal \- InCred, [https://www.incredevals.org/institutions/](https://www.incredevals.org/institutions/)  
26. Effective May 1, 2026 | Removal of Repeat Courses for Fall 2026 and Beyond, [https://interpretations.naia.org/effective-may-1-2026-removal-of-repeat-courses-for-fall-2026-and-beyond/](https://interpretations.naia.org/effective-may-1-2026-removal-of-repeat-courses-for-fall-2026-and-beyond/)  
27. Navigating the NAIA's Updated Eligibility Rules \- Honest Game, [https://honestgame.com/blog/new-naia-rules/](https://honestgame.com/blog/new-naia-rules/)  
28. Student-Athlete Eligibility \- Olivet Nazarene University, [https://www.onutigers.com/general/student\_athlete\_eligibility](https://www.onutigers.com/general/student_athlete_eligibility)  
29. F-1 Visa for Athletes with a Sports Scholarship in the USA: Everything You Need to Know, [https://playwithnewvision.com/en/blog/f1-visa-sports-scholarship-usa/](https://playwithnewvision.com/en/blog/f1-visa-sports-scholarship-usa/)  
30. International Students \- NAIA, [https://www.naia.org/findyourpath/international/index](https://www.naia.org/findyourpath/international/index)  
31. Student Visa \- Travel.gov, [https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html](https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html)  
32. F-1 Visa: The I-20 & Sevis Process | Eastern Florida State College, [https://www.easternflorida.edu/admissions/international/i-20-sevis-process.php](https://www.easternflorida.edu/admissions/international/i-20-sevis-process.php)  
33. International Students \- NAIA, [https://www.naia.org/student-athletes/prospective/international-students/](https://www.naia.org/student-athletes/prospective/international-students/)  
34. Hero Kanu heads international class of college FB signings \- theScore, [https://www.thescore.com/ncaaf/news/2250712/hero-kanu-heads-international-class-of-college-fb-signings](https://www.thescore.com/ncaaf/news/2250712/hero-kanu-heads-international-class-of-college-fb-signings)  
35. International Player Pathway \- NFL Football Operations, [https://operations.nfl.com/programs-initiatives/international-growth/international-player-pathway](https://operations.nfl.com/programs-initiatives/international-growth/international-player-pathway)  
36. Student Athletes: NCAA, NAIA, & Nutrition \- Gridley High School, [https://ghs.gusd.org/Counseling/College--Career-Readiness/Student-Athletes-NCAA-NAIA--Nutrition/index.html](https://ghs.gusd.org/Counseling/College--Career-Readiness/Student-Athletes-NCAA-NAIA--Nutrition/index.html)  
37. Dein Weg in die NFL: Guide für deutsche Talente (2026) | Footballschland, [https://footballschland.de/weg-in-die-nfl/](https://footballschland.de/weg-in-die-nfl/)  
38. 2025 Top Football Recruits International \- 247 Sports, [https://247sports.com/season/2025-football/recruitrankings/?InstitutionGroup=HighSchool\&State=Int](https://247sports.com/season/2025-football/recruitrankings/?InstitutionGroup=HighSchool&State=Int)  
39. Top Front Rush Alternatives & Competitors 2026 \- SoftwareWorld, [https://www.softwareworld.co/competitors/front-rush-alternatives/](https://www.softwareworld.co/competitors/front-rush-alternatives/)  
40. International Student Athletes: How to Get Recruited \- NCSA, [https://www.ncsasports.org/recruiting/how-to-get-recruited/international-athletes](https://www.ncsasports.org/recruiting/how-to-get-recruited/international-athletes)  
41. Head Men's & Women's Tennis Coach in Richmond, IN for Earlham College \- NCAA Market, [https://ncaamarket.ncaa.org/jobs/22395405/head-men-s-women-s-tennis-coach](https://ncaamarket.ncaa.org/jobs/22395405/head-men-s-women-s-tennis-coach)  
42. Women's Basketball Head Coaching Position Open for Applicants \- The Apprentice School, [https://gobuilders.com/news/2025/1/13/womens-basketball-head-coaching-position-open-for-applicants.aspx](https://gobuilders.com/news/2025/1/13/womens-basketball-head-coaching-position-open-for-applicants.aspx)  
43. 5 Best Text Recruiting Software for High-Volume Hiring \- TextUs, [https://textus.com/blog/best-text-recruiting-software](https://textus.com/blog/best-text-recruiting-software)  
44. WhatsApp Business API: Complete Guide, Pricing & Setup (2026) \- Convex Interactive, [https://convexinteractive.com/blog/whatsapp-business-api/](https://convexinteractive.com/blog/whatsapp-business-api/)  
45. WhatsApp Business API: What It Is, How It Works, and Pricing \[2026 Guide\] \- GuruSup, [https://gurusup.com/blog/whatsapp-business-api-guide](https://gurusup.com/blog/whatsapp-business-api-guide)  
46. WhatsApp Business API Webhook Guide 2025: Setup, Verify, Parse & Respond \- WA.Expert, [https://wa.expert/pages/whatsapp-webhook-guide.html](https://wa.expert/pages/whatsapp-webhook-guide.html)  
47. WhatsApp Business Bot Development in 2026: Build a Production-Grade AI Chatbot, [https://www.groovyweb.co/blog/whatsapp-business-bot-development-2026](https://www.groovyweb.co/blog/whatsapp-business-bot-development-2026)  
48. NAIA Eligibility Center, [https://www.naia.org/why-naia/eligibility-center](https://www.naia.org/why-naia/eligibility-center)  
49. Becoming a NAIA Student Athlete \- Point University, [https://point.edu/wp-content/uploads/2019/05/Transfer\_NAIA\_Eligibility\_Process\_Guide-Updated-2019.pdf](https://point.edu/wp-content/uploads/2019/05/Transfer_NAIA_Eligibility_Process_Guide-Updated-2019.pdf)  
50. NAIA Eligibility \- Vanguard University, [https://vanguardlions.com/sports/2023/1/3/3326\_133172544657861730.aspx](https://vanguardlions.com/sports/2023/1/3/3326_133172544657861730.aspx)  
51. ABOUT InCred · Custom Portal, [https://www.incredevals.org/about/](https://www.incredevals.org/about/)  
52. View Eligibility Resources on PlayNAIA.org, [https://www.naia.org/wp-content/uploads/2026/06/PlayNAIA\_Coaches\_Toolkit.pdf](https://www.naia.org/wp-content/uploads/2026/06/PlayNAIA_Coaches_Toolkit.pdf)  
53. International Students \- Spring Arbor University, [https://springarbor.edu/admissions-and-aid/undergraduate/undergraduate-international-students.php](https://springarbor.edu/admissions-and-aid/undergraduate/undergraduate-international-students.php)  
54. Paving the way for international student-athletes \- NAIA, [https://www.naia.org/wp-content/uploads/2026/07/InCred\_Info\_Sheet\_NAIA\_logo.pdf](https://www.naia.org/wp-content/uploads/2026/07/InCred_Info_Sheet_NAIA_logo.pdf)  
55. Transcript and Evaluation \- Spring Arbor University, [https://legacy.arbor.edu/admissions/undergraduate/international-students/transcript-and-evaluation/](https://legacy.arbor.edu/admissions/undergraduate/international-students/transcript-and-evaluation/)  
56. International Student \- Fort Wayne \- University of Saint Francis, [https://www.sf.edu/admissions/undergraduate-admissions/international-student/](https://www.sf.edu/admissions/undergraduate-admissions/international-student/)  
57. Students and the Form I-20 \- Study in the States \- Homeland Security, [https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20](https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20)

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADMAAAAWCAYAAABtwKSvAAAAvklEQVR4Xu2WMQ4BURRFn4iISDQSoleLTqKjlmjVLMAGxAZEp7KLWYFCoxCxCAtxbqbxp6EhHu8kp7rNn/zc+8csCIK/Z4QnnGGlkLmkhnO84gLraewT3Yxu6IwrbKSxT8o4xiNusJnGPinhAA+4w04a+6SKa7xht5C54XEYluZ0GHRoHf5ijidb66UV07sztXwI3KFiq+Aq+tCcfoSYYIY9y9crCN6AlqpteW+e2bIv71Mf9y+6tR/5Cwg+xR1jFxldPVxd4AAAAABJRU5ErkJggg==>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAWCAYAAABHcFUAAAAAuklEQVR4Xu2UIQpCQRRFn4iICBZBsZvFJtg0C1azLsANiBsQm8ld/BUYLAYRF+FCPJcpzi+a/vvy58BJN8ww3DtmiUSFmOENV9jIZa60cI1P3GA7jn3RS+nF7rjDThz7Usc5XvGA3Tj2pYYTvOAJB3HsSxP3+MJhLiuczwFszXkAOlyXeFgJvgqtTavTv7W0UHg3VGAVWYWemvNlxAIzHFlYW+Kv0LL6Fnr1zZ4V1Lcxnn/0aCX71avLG+drGV1wwfoWAAAAAElFTkSuQmCC>

[image3]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAAWCAYAAAC/kK73AAAAvElEQVR4Xu2VsQqBURiGP0mSsiiym2VTNmZlNXMBbkBuQDaTu3AFBotBchEuxPP2L85foizfqe+pZ3qX0+m87zELgsA1E7ziAmulzD0NXOIDV9hMY//oxnXzN9xgK439U8UpXnCH7TT2TwVHeMYD9tLYP3Xc4hP7pcwl76VdWwal1QF10LtlMpNaEa2Jdn1uRUldo9KpfCrh2DI4sJjhCQdWrEgQfECL0bXinX+zY47e/xCPP7q3DH/P4F9eABkZXaab0KkAAAAASUVORK5CYII=>

[image4]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAbCAYAAAB1NA+iAAABA0lEQVR4XmNgGAXowBOI/xOJi6B6sIKFQPwbiG3QxBmB2AiIHwJxEJocHAgC8WkgfgDE0qhScDAHiF3QBWFAH4g/AfEaIGaBioFoAyBmhfInQtVhBdEMED+WI4mBXAKylRvKBzlfACGNCkAK/wBxABBLArE8EM8E4lZkRbgAzP9/gfgJED8C4ldQPk4/IwNjIP7KgOp/XiBeBcRKUD4zVAwrgPkfOY7FgXgyEHNA+RFAnIWQRgUUGQBKJPMZsCcgGOAB4sVArIguAQKwALzLALEVG4hhgLgGZBkGwBaAMACK/wogfg3Elmhy4Oh5xoDIJMhRCMK/kOR2ADEnRNsoGAVUBAB1QjwbjaJGWAAAAABJRU5ErkJggg==>

[image5]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAmwAAABPCAYAAABWMpmUAAAEEUlEQVR4Xu3dT8ilUxwH8CMUmcmUmj+ZkGxELBSNlCwspowmFhamZiHNXg0ZO5LFlIXMwkSKhT8pC7FAUsoIe6XUkCwsKLGhwe/Xcx/33PPOve+9971v917z+dS393me88zc7a9znvM7pQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGzNjZF3IzcP7u+rxgAAWAGPRfZEvonsiJwYHQYAYNmyYLsk8kPk+sjR0WEAAJbtzsHfXBJ9M3J1NTavnKXb1T4EAGA+uRyacpbt/chl1dg8Lor8GNnfDgAAsHyXR16P/BW5qxkDAGAFPBA5GfkncqgZAwBgBRwZ/M2C7Yl6AACA5bupdG1BUhZsz1ZjAABMIYuozC+la+FxvvxZvVcnv02b5N7IuTL6b3IDQ+/WMizmAAAY4/bIr6Urph5vxsbJQi3ffbEdaBxr7r+PfDe4Phz5oBoDAGCC/MYsC7Ys3GbxbfugkrtBr2menSld0ZYOFqcnAAD/A1eUjcuQffqZqkXJI6jy/z0dubQZG+fi0vVXm8eByEftQwCAdXRb5I/SNbDtPRf5rLpfhDtK9zt/Rx5qxrbDC6XbMdofLg8AsLZeLl3D2ZTHQ11buiLu+f/eWJz8Nq2fwbuyGVu0nJnb2T4EAFhHX0XODq6Pl+7br+si9wyeLVp+l5YF2zNl/uVOAIALShZPfcuNSWd63hD5umxsyVFnGlmkZbGWvztpUwEAAKUrnurzN/ums7kZYdqNAfPI5dB+aXQ7fwcAYO3lt2rvlNENB+mp5j7ljs3dkX0TMotHy+xtPgAALig5u/ZqGc6upVsiX5aNBdyi5QxbNsb1DRsAwBi55Pl7Gf1+7efBfbbd2E5ZrL1dLIUCAKyknFHLZraLaOmRLULaTQ91sigFAGBGD5auz9u0rirjl2ezIW424M1drXnI+29leFj8K8VyKwDAzLKFRx4EP63c5HC2fVg5VV3XzX/Tw9U1AABTyFm1nF2bVm5++DDyRjtQOVpd181/0+HqGgCATXxcNh4sP232lOnku3luKAAAczi9hUyjbf7byz5v+5tnAAAswbjmvwAArIDzNf9NRyJvlW7jAgAAS/J05FwZfu/2UxkWaHuLnaIAADPLJcv+cPlxTkTeixxqB2Z0LHIgcnc7AADA1u0oWy/YHok8WYaNdAEA2ER+a5anEXwe2Rl5KfJpk5xdS4so2AAAmFEuh95fukPfN6NgAwBYki9Kd/5nFm+7I/ua7Bq8p2ADAFiST0q3s3OSg5HXImcix5sxAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWDf/AiarrmKClmjDAAAAAElFTkSuQmCC>

[image6]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAAbCAYAAACTHcTmAAABP0lEQVR4Xu2UvytGURjHH4OiiInkx2TxoyiTYjRQ6s3KLoNFiUxKJjFgNchgMrJYbFb/gIGU0WQh8fk657733pMX97iLej/16Z77POd97jn3uec1q/MLunAD28NELA24hQ/YE+SiGcNnr8Z/phlP8B5fcSKfjmMOd3Ad33E2ny5OB55hL66ZKzqfmxHBKi74sVaooioezZC5d9ni75Oi29UZBWnEQ5zMxNQgNeo4E0towyV/rckUvplbWeg5NqVTPxkxt4hkV19SelFt4RT7g7iO6R1e2Tc/rsUKLoZBS4veYqeP6fhW8AJHfSyHJqgZN9gX5IR2cG2usB4gBnDa3B/Npo9VUZefLH1vjziYye/hSyav8RF2m1uAVlrK8U0Yx0v74XMqyr65UzaDw0Euml08wGVzfSkFFWr11zr/jQ+ggT48d0wpbgAAAABJRU5ErkJggg==>

[image7]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAAaCAYAAAB7GkaWAAAAnElEQVR4XmNgGHjADcSFQKyGLgECRUD8H4jT0SVAQASIHYCYFU0cN2AGYmMgtoGy4QBkxAQgrgXi00DciyzpCsQ1QMwHxAeAeCUDku5MINYHYksg/gbEETAJZNAAxE+AWBFNHOyFq0A8BYgZ0eQYPID4FxC7ALE6A8QUOJjBAHGpMAMklECOhAM/Boh9G4C4gAGL0TxALIAuOBIAANr5E9moi3bFAAAAAElFTkSuQmCC>

[image8]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAaCAYAAAC6nQw6AAABFElEQVR4XmNgGAXEAicgvgvEj4jELhBtqIARiKcA8UogVoDyQWAOEP8DYg8onxmI7YH4ARCbQsVQgDgQrwJiMSQxQSA+zQDRJI0kzgPEi4FYBkkMDkDOLEQT0wfiT0C8BohZkMRBFkwCYl4kMTgIBWI1NLFoIP4PxOVo4sJAnMaA8D5BAAqf30Bsgy5BCsAVPiQDYyD+yoAZPshAD4gjGAh4EVf4IINMBkhY4QQgG+Yz0CF8uIG4EYhnAzE/mhwKIBQ+gUBsAMTbgdgSTQ6chs4B8TsGSNjA8Bcgvs4AMRwGVIHYAoh3M0BcTxFogGKKgAgQH2GAuCobiDlRpYkHoCyyB4ibgdgWTY5kwMoAib1RMFAAAP58NURr1GQeAAAAAElFTkSuQmCC>

[image9]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAaCAYAAABVX2cEAAABHElEQVR4XmNgGAWUAkcgfg3E/6F4BxBzIsnzAfEuJHkQXgfE3EhqUAAjEM8C4l9A/BOILVGlwSAIiNcwoFqEFQgC8UIgzmeA2DyFAWIBMigC4mg0MaxAH4j7gVgSiK8D8RMgVkSSZwHi2VB1BAHIxnQou4EB4rocuCwDgwgDxOUgHxAEfUBsDGXrAPF7ID4BxPxQMRsgngxl4wWw8ALZDgIgLy0H4n9A7AEVA7mapPBCDnCQISDDQIaCYo+s8IIBkPdA3gR514mByPACuQYUFqboEkAQwwCJiGtA3IkmhxWghxcyEGeAJBOQgUSFF8gLoKzBhS4BBQ1A/BaINdHEUYALEH9hQOQ1UBbyRlEBAaBkAsqrBMNrFIyCIQMA260zNBT6yKgAAAAASUVORK5CYII=>

[image10]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAmwAAAAyCAYAAADhjoeLAAAChklEQVR4Xu3csauOURwH8CMphSSDTFxJWVCKiYnBwMCibP4BG2WhsBGDQSJZlTIwUd6yKINJBhRSoowUC7+f57zuuY/7Xi+DW+/9fOrbPec8577d8ds593lLAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgXuyPnOut3Yos6q3N5XLkbn+xOhS5HdkVeRo5OPPxT58jJ/qL1f3Imci20n1Wyr/teGQqsjpyta4DAEykLGsHemtZ4saRhel6ZEsZXfAeRfbU8cbIi+ZZWhn5XkYXtieRVXX8PLImsj3y4deOUt40YwCAibIh8j6yvM4vRraW7jRrlCxmD0t3qjaOPF270cyznA3tjJwvo0/YNkduNvPclwXzXplZ0gZlutQBAEyUfaUrUGtrBmXu4rO4dCdmeQ35L/Kz25OxvMpcX0YXtjxJ6xe2nA/K74Ut/34AgIkzKN0J29CR+nNFs9b3pyvQUdaV7kpzSZ3vaMajClsWytkK26uisAEAC0SWtQfNPK8g07VmbTZ5HZrXon9T2vIa81gd5xXslebZqMLmhA0AWPDyOjRPsVr5YkD+Y/84lpWuhB0u06dlfbl+qZmfbcZDbWHL/Xkal7LYZdFbWuffSvcCQ+79VNfSs2YMADAxsgzlCVu+eDC0N/KymY/raOROf7E6HfkaeVvzun1YfYmcrOMLZeaLCfk7U6U7zXtcurdKs1S+a/Z8bMYAAPxnWdQ2RXb3H5Tu60fG/QoSAIAFIa9P883O2XKq2QcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADCffgDTvl3V4NUmGgAAAABJRU5ErkJggg==>