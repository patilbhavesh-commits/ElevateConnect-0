## ElevateConnect - Complete Data Seeder Script
## Populates: Drives, Applications, Interview Questions, Chat Messages, Courses, Notifications

$BASE = "http://localhost:8089/api"
$headers = @{ "Content-Type" = "application/json" }

function Login($email, $password) {
    $body = @{ email = $email; password = $password } | ConvertTo-Json
    $res = Invoke-WebRequest -Uri "$BASE/auth/signin" -Method POST -Headers $headers -Body $body -UseBasicParsing
    $data = $res.Content | ConvertFrom-Json
    return $data
}

function AuthHeaders($token) {
    return @{ "Content-Type" = "application/json"; "Authorization" = "Bearer $token" }
}

Write-Host "`n========== STEP 1: Login all users ==========" -ForegroundColor Cyan

# HR Logins
$hr1 = Login "ananya.mehta@infosys.com" "hr@123"
Write-Host "  HR1 (Ananya/Infosys) logged in. ID=$($hr1.id)"
$hr2 = Login "rohit.kapoor@tcs.com" "hr@123"
Write-Host "  HR2 (Rohit/TCS) logged in. ID=$($hr2.id)"
$hr3 = Login "kavita.singh@wipro.com" "hr@123"
Write-Host "  HR3 (Kavita/Wipro) logged in. ID=$($hr3.id)"

# TPO Login
$tpo = Login "econnectelevate@gmail.com" "tpo@123"
Write-Host "  TPO Admin logged in. ID=$($tpo.id)"

# Student Logins
$st1 = Login "rahul.sharma@student.com" "student@123"
Write-Host "  Student1 (Rahul) logged in. ID=$($st1.id)"
$st2 = Login "priya.deshmukh@student.com" "student@123"
Write-Host "  Student2 (Priya) logged in. ID=$($st2.id)"
$st3 = Login "amit.patil@student.com" "student@123"
Write-Host "  Student3 (Amit) logged in. ID=$($st3.id)"

# Alumni Logins
$al1 = Login "sneha.kulkarni@alumni.com" "alumni@123"
Write-Host "  Alumni1 (Sneha) logged in. ID=$($al1.id)"
$al2 = Login "vikram.joshi@alumni.com" "alumni@123"
Write-Host "  Alumni2 (Vikram) logged in. ID=$($al2.id)"
$al3 = Login "neha.bhosale@alumni.com" "alumni@123"
Write-Host "  Alumni3 (Neha) logged in. ID=$($al3.id)"


Write-Host "`n========== STEP 2: HR creates 3 Placement Drives ==========" -ForegroundColor Cyan

# Drive 1 - Infosys (by HR1)
$drive1Body = @{
    companyName = "Infosys"
    role = "Software Developer"
    package = "6.5 LPA"
    location = "Pune, Maharashtra"
    date = "2026-04-15"
    deadline = "2026-04-10"
    description = "Infosys is hiring fresh graduates for Software Developer positions. Join our team and work on cutting-edge enterprise solutions using Java, Spring Boot, and cloud technologies. Training provided through Infosys Mysore campus."
    eligibility = "B.Tech/BE with 60% marks, No active backlogs"
    type = "Full-time"
} | ConvertTo-Json
$d1 = Invoke-WebRequest -Uri "$BASE/drives" -Method POST -Headers (AuthHeaders $hr1.token) -Body $drive1Body -UseBasicParsing
$drive1 = ($d1.Content | ConvertFrom-Json)
Write-Host "  Drive 1 created: Infosys - Software Developer (ID=$($drive1.id))"

# Drive 2 - TCS (by HR2)
$drive2Body = @{
    companyName = "TCS"
    role = "Data Analyst"
    package = "7.2 LPA"
    location = "Mumbai, Maharashtra"
    date = "2026-04-20"
    deadline = "2026-04-15"
    description = "TCS Digital hiring for Data Analyst roles. Work with big data technologies, Python, SQL, and visualization tools. Be part of TCS's digital transformation initiatives serving global Fortune 500 clients."
    eligibility = "B.Tech/MCA with 65% marks, CGPA >= 7.0"
    type = "Full-time"
} | ConvertTo-Json
$d2 = Invoke-WebRequest -Uri "$BASE/drives" -Method POST -Headers (AuthHeaders $hr2.token) -Body $drive2Body -UseBasicParsing
$drive2 = ($d2.Content | ConvertFrom-Json)
Write-Host "  Drive 2 created: TCS - Data Analyst (ID=$($drive2.id))"

# Drive 3 - Wipro (by HR3)
$drive3Body = @{
    companyName = "Wipro"
    role = "Cloud Engineer Intern"
    package = "25,000/month stipend"
    location = "Bangalore, Karnataka"
    date = "2026-05-01"
    deadline = "2026-04-25"
    description = "Wipro is looking for Cloud Engineering Interns. Work with AWS and Azure cloud services, containerization with Docker/Kubernetes, and DevOps pipelines. 6-month internship with PPO opportunity based on performance."
    eligibility = "B.Tech/BE students, Final year, No backlogs"
    type = "Internship"
} | ConvertTo-Json
$d3 = Invoke-WebRequest -Uri "$BASE/drives" -Method POST -Headers (AuthHeaders $hr3.token) -Body $drive3Body -UseBasicParsing
$drive3 = ($d3.Content | ConvertFrom-Json)
Write-Host "  Drive 3 created: Wipro - Cloud Engineer Intern (ID=$($drive3.id))"


Write-Host "`n========== STEP 3: TPO approves all 3 Drives ==========" -ForegroundColor Cyan

$tpoAuth = AuthHeaders $tpo.token
Invoke-WebRequest -Uri "$BASE/tpo/drives/$($drive1.id)/approve" -Method PUT -Headers $tpoAuth -UseBasicParsing | Out-Null
Write-Host "  Drive 1 (Infosys) APPROVED"
Invoke-WebRequest -Uri "$BASE/tpo/drives/$($drive2.id)/approve" -Method PUT -Headers $tpoAuth -UseBasicParsing | Out-Null
Write-Host "  Drive 2 (TCS) APPROVED"
Invoke-WebRequest -Uri "$BASE/tpo/drives/$($drive3.id)/approve" -Method PUT -Headers $tpoAuth -UseBasicParsing | Out-Null
Write-Host "  Drive 3 (Wipro) APPROVED"


Write-Host "`n========== STEP 4: Students apply to Drives ==========" -ForegroundColor Cyan

# Rahul applies to Infosys & TCS
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st1.id)&driveId=$($drive1.id)" -Method POST -Headers (AuthHeaders $st1.token) -UseBasicParsing | Out-Null
Write-Host "  Rahul applied to Infosys"
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st1.id)&driveId=$($drive2.id)" -Method POST -Headers (AuthHeaders $st1.token) -UseBasicParsing | Out-Null
Write-Host "  Rahul applied to TCS"

# Priya applies to all 3
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st2.id)&driveId=$($drive1.id)" -Method POST -Headers (AuthHeaders $st2.token) -UseBasicParsing | Out-Null
Write-Host "  Priya applied to Infosys"
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st2.id)&driveId=$($drive2.id)" -Method POST -Headers (AuthHeaders $st2.token) -UseBasicParsing | Out-Null
Write-Host "  Priya applied to TCS"
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st2.id)&driveId=$($drive3.id)" -Method POST -Headers (AuthHeaders $st2.token) -UseBasicParsing | Out-Null
Write-Host "  Priya applied to Wipro"

# Amit applies to TCS & Wipro
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st3.id)&driveId=$($drive2.id)" -Method POST -Headers (AuthHeaders $st3.token) -UseBasicParsing | Out-Null
Write-Host "  Amit applied to TCS"
Invoke-WebRequest -Uri "$BASE/applications/apply?userId=$($st3.id)&driveId=$($drive3.id)" -Method POST -Headers (AuthHeaders $st3.token) -UseBasicParsing | Out-Null
Write-Host "  Amit applied to Wipro"


Write-Host "`n========== STEP 5: Update Application Statuses ==========" -ForegroundColor Cyan

# Get all applications to find IDs
$allApps = (Invoke-WebRequest -Uri "$BASE/applications/all" -Method GET -Headers $tpoAuth -UseBasicParsing).Content | ConvertFrom-Json

foreach ($app in $allApps) {
    $userName = $app.user.name
    $company = $app.drive.companyName
    
    # Rahul @ Infosys -> Shortlisted
    if ($userName -match "Rahul" -and $company -match "Infosys") {
        Invoke-WebRequest -Uri "$BASE/applications/$($app.id)/status" -Method PUT -Headers $tpoAuth -Body '{"status":"Shortlisted"}' -UseBasicParsing | Out-Null
        Write-Host "  Rahul @ Infosys -> Shortlisted"
    }
    # Rahul @ TCS -> Interviewed
    if ($userName -match "Rahul" -and $company -match "TCS") {
        Invoke-WebRequest -Uri "$BASE/applications/$($app.id)/status" -Method PUT -Headers $tpoAuth -Body '{"status":"Interviewed"}' -UseBasicParsing | Out-Null
        Write-Host "  Rahul @ TCS -> Interviewed"
    }
    # Priya @ Infosys -> Selected
    if ($userName -match "Priya" -and $company -match "Infosys") {
        Invoke-WebRequest -Uri "$BASE/applications/$($app.id)/status" -Method PUT -Headers $tpoAuth -Body '{"status":"Selected"}' -UseBasicParsing | Out-Null
        Write-Host "  Priya @ Infosys -> Selected"
    }
    # Priya @ TCS -> Interviewed
    if ($userName -match "Priya" -and $company -match "TCS") {
        Invoke-WebRequest -Uri "$BASE/applications/$($app.id)/status" -Method PUT -Headers $tpoAuth -Body '{"status":"Interviewed"}' -UseBasicParsing | Out-Null
        Write-Host "  Priya @ TCS -> Interviewed"
    }
    # Priya @ Wipro -> Applied (no change)
    # Amit @ TCS -> Rejected
    if ($userName -match "Amit" -and $company -match "TCS") {
        Invoke-WebRequest -Uri "$BASE/applications/$($app.id)/status" -Method PUT -Headers $tpoAuth -Body '{"status":"Rejected"}' -UseBasicParsing | Out-Null
        Write-Host "  Amit @ TCS -> Rejected"
    }
    # Amit @ Wipro -> Shortlisted
    if ($userName -match "Amit" -and $company -match "Wipro") {
        Invoke-WebRequest -Uri "$BASE/applications/$($app.id)/status" -Method PUT -Headers $tpoAuth -Body '{"status":"Shortlisted"}' -UseBasicParsing | Out-Null
        Write-Host "  Amit @ Wipro -> Shortlisted"
    }
}


Write-Host "`n========== STEP 6: Alumni post Interview Questions ==========" -ForegroundColor Cyan

# Sneha posts 1 question (Google)
$q1 = @{
    company = "Google"
    role = "Software Engineer"
    question = "Design a URL shortener service like bit.ly. How would you handle millions of requests per day, ensure uniqueness, and manage expiration of URLs?"
    answer = "Use a base62 encoded hash of an auto-incrementing ID stored in a distributed database. Use Redis for caching popular URLs. Implement a cleanup service for expired URLs using TTL. For scalability, use consistent hashing across multiple DB shards."
    difficulty = "Hard"
    category = "System Design"
} | ConvertTo-Json -Depth 3
Invoke-WebRequest -Uri "$BASE/questions" -Method POST -Headers (AuthHeaders $al1.token) -Body $q1 -UseBasicParsing | Out-Null
Write-Host "  Sneha posted: Google System Design question"

# Sneha posts another
$q2 = @{
    company = "Infosys"
    role = "Software Developer"
    question = "What is the difference between Spring and Spring Boot? Why is Spring Boot preferred for microservices development?"
    answer = "Spring is a comprehensive framework requiring XML configuration. Spring Boot provides auto-configuration, embedded servers (Tomcat), and starter dependencies that eliminate boilerplate. It is preferred for microservices because of fast startup, standalone deployment, and production-ready features like health checks and metrics."
    difficulty = "Medium"
    category = "Java/Spring"
} | ConvertTo-Json -Depth 3
Invoke-WebRequest -Uri "$BASE/questions" -Method POST -Headers (AuthHeaders $al1.token) -Body $q2 -UseBasicParsing | Out-Null
Write-Host "  Sneha posted: Infosys Java/Spring question"

# Vikram posts 1 question (Amazon)
$q3 = @{
    company = "Amazon"
    role = "SDE-1"
    question = "Given an array of integers, find two numbers that add up to a specific target. What is the optimal time complexity solution?"
    answer = "Use a HashMap to store complement values. Iterate through the array, for each element check if its complement (target - current) exists in the map. If yes, return the pair. If no, add current element to the map. Time complexity: O(n), Space: O(n)."
    difficulty = "Easy"
    category = "Data Structures & Algorithms"
} | ConvertTo-Json -Depth 3
Invoke-WebRequest -Uri "$BASE/questions" -Method POST -Headers (AuthHeaders $al2.token) -Body $q3 -UseBasicParsing | Out-Null
Write-Host "  Vikram posted: Amazon DSA question"

# Vikram posts another
$q4 = @{
    company = "TCS"
    role = "Data Analyst"
    question = "Explain the difference between INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOIN in SQL with examples."
    answer = "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matching rows from right (NULL if no match). RIGHT JOIN is the opposite. FULL OUTER JOIN returns all rows from both tables with NULLs where there is no match. Example: SELECT * FROM employees e INNER JOIN departments d ON e.dept_id = d.id;"
    difficulty = "Medium"
    category = "SQL/Database"
} | ConvertTo-Json -Depth 3
Invoke-WebRequest -Uri "$BASE/questions" -Method POST -Headers (AuthHeaders $al2.token) -Body $q4 -UseBasicParsing | Out-Null
Write-Host "  Vikram posted: TCS SQL question"

# Neha posts 1 question (Wipro)
$q5 = @{
    company = "Wipro"
    role = "Cloud Engineer"
    question = "What is the difference between IaaS, PaaS, and SaaS? Give real-world examples of each from AWS."
    answer = "IaaS (Infrastructure as a Service): EC2, S3 - you manage OS and applications. PaaS (Platform as a Service): Elastic Beanstalk, RDS - platform manages infrastructure, you deploy code. SaaS (Software as a Service): Amazon WorkMail, Chime - fully managed applications. The key difference is the level of abstraction and control."
    difficulty = "Easy"
    category = "Cloud Computing"
} | ConvertTo-Json -Depth 3
Invoke-WebRequest -Uri "$BASE/questions" -Method POST -Headers (AuthHeaders $al3.token) -Body $q5 -UseBasicParsing | Out-Null
Write-Host "  Neha posted: Wipro Cloud Computing question"

# Neha posts another
$q6 = @{
    company = "Microsoft"
    role = "Software Engineer"
    question = "What are SOLID principles in object-oriented programming? Explain the Single Responsibility Principle with a real-world code example."
    answer = "SOLID: S-Single Responsibility, O-Open/Closed, L-Liskov Substitution, I-Interface Segregation, D-Dependency Inversion. SRP means a class should have only one reason to change. Example: Instead of a User class handling authentication, email sending, and database operations, split into UserAuth, EmailService, and UserRepository classes."
    difficulty = "Medium"
    category = "OOP Concepts"
} | ConvertTo-Json -Depth 3
Invoke-WebRequest -Uri "$BASE/questions" -Method POST -Headers (AuthHeaders $al3.token) -Body $q6 -UseBasicParsing | Out-Null
Write-Host "  Neha posted: Microsoft OOP question"


Write-Host "`n========== STEP 7: Chat Messages (Student <-> Alumni) ==========" -ForegroundColor Cyan

# Rahul chats with Sneha (Alumni1)
$msg1 = @{ receiverId = $al1.id; message = "Hi Sneha! I saw your interview question about Google. I have my Infosys interview next week. Any tips for the technical round?" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $st1.token) -Body $msg1 -UseBasicParsing | Out-Null
Write-Host "  Rahul -> Sneha: Interview tips request"

$msg2 = @{ receiverId = $st1.id; message = "Hey Rahul! For Infosys, focus on Java basics and Spring Boot. They love asking about dependency injection and REST API design. Also brush up on SQL queries. Good luck!" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $al1.token) -Body $msg2 -UseBasicParsing | Out-Null
Write-Host "  Sneha -> Rahul: Interview guidance reply"

$msg3 = @{ receiverId = $al1.id; message = "Thanks a lot Sneha! Should I also prepare for system design at Infosys level?" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $st1.token) -Body $msg3 -UseBasicParsing | Out-Null
Write-Host "  Rahul -> Sneha: Follow-up question"

$msg4 = @{ receiverId = $st1.id; message = "Not usually at fresher level, but knowing basic HLD concepts like load balancing and caching will definitely impress. Check out the Gaurav Sen YouTube channel for quick overviews." } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $al1.token) -Body $msg4 -UseBasicParsing | Out-Null
Write-Host "  Sneha -> Rahul: System design advice"

# Priya chats with Vikram (Alumni2)
$msg5 = @{ receiverId = $al2.id; message = "Hello Vikram sir! I got selected at Infosys but I also have TCS interview coming. Can you share your experience at TCS?" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $st2.token) -Body $msg5 -UseBasicParsing | Out-Null
Write-Host "  Priya -> Vikram: TCS experience request"

$msg6 = @{ receiverId = $st2.id; message = "Congratulations on Infosys selection, Priya! At TCS, for Data Analyst role they focus heavily on SQL, Python pandas, and visualization with Tableau or Power BI. Practice aggregation queries and window functions." } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $al2.token) -Body $msg6 -UseBasicParsing | Out-Null
Write-Host "  Vikram -> Priya: TCS guidance"

$msg7 = @{ receiverId = $al2.id; message = "That is really helpful! One more question - did TCS ask about machine learning basics in the Data Analyst round?" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $st2.token) -Body $msg7 -UseBasicParsing | Out-Null
Write-Host "  Priya -> Vikram: ML question follow-up"

$msg8 = @{ receiverId = $st2.id; message = "Yes! They asked basic ML concepts like regression vs classification and confusion matrix. Nothing too deep, but knowing fundamentals helps. Also prepare a mini-project to discuss." } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $al2.token) -Body $msg8 -UseBasicParsing | Out-Null
Write-Host "  Vikram -> Priya: ML basics reply"

# Amit chats with Neha (Alumni3)
$msg9 = @{ receiverId = $al3.id; message = "Hi Neha! I got rejected from TCS but shortlisted for Wipro Cloud Engineer intern. Can you help me prepare for cloud computing interview?" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $st3.token) -Body $msg9 -UseBasicParsing | Out-Null
Write-Host "  Amit -> Neha: Cloud computing help request"

$msg10 = @{ receiverId = $st3.id; message = "Don't worry about TCS, Amit! For Wipro Cloud role, focus on AWS services like EC2, S3, Lambda, and VPC. They also ask about Docker basics and CI/CD pipelines. Practice deploying a simple app on AWS free tier." } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $al3.token) -Body $msg10 -UseBasicParsing | Out-Null
Write-Host "  Neha -> Amit: Cloud prep guide"

$msg11 = @{ receiverId = $al3.id; message = "Thank you so much Neha! I have deployed a Spring Boot app on EC2 before. Should I also learn Kubernetes for the interview?" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $st3.token) -Body $msg11 -UseBasicParsing | Out-Null
Write-Host "  Amit -> Neha: Kubernetes question"

$msg12 = @{ receiverId = $st3.id; message = "Great that you have EC2 experience! For intern level, basic Kubernetes concepts like pods, services, and deployments are enough. They won't go deep into K8s but knowing the basics shows initiative. You got this!" } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/chat/send" -Method POST -Headers (AuthHeaders $al3.token) -Body $msg12 -UseBasicParsing | Out-Null
Write-Host "  Neha -> Amit: Encouragement & K8s reply"


Write-Host "`n========== STEP 8: TPO creates Courses ==========" -ForegroundColor Cyan

$c1 = @{ name = "Advanced Java Programming"; code = "CS-501"; description = "Covers Spring Boot, Hibernate, Microservices architecture, REST APIs, and design patterns for enterprise Java development."; credits = 4; semester = 7 } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/tpo/courses" -Method POST -Headers $tpoAuth -Body $c1 -UseBasicParsing | Out-Null
Write-Host "  Course 1: Advanced Java Programming (CS-501)"

$c2 = @{ name = "Data Science & Analytics"; code = "CS-502"; description = "Python for data analysis, machine learning fundamentals, SQL advanced queries, data visualization with Tableau and Power BI."; credits = 4; semester = 7 } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/tpo/courses" -Method POST -Headers $tpoAuth -Body $c2 -UseBasicParsing | Out-Null
Write-Host "  Course 2: Data Science & Analytics (CS-502)"

$c3 = @{ name = "Cloud Computing & DevOps"; code = "CS-503"; description = "AWS core services, Docker containers, Kubernetes orchestration, CI/CD pipelines with Jenkins/GitHub Actions, and Infrastructure as Code."; credits = 3; semester = 8 } | ConvertTo-Json
Invoke-WebRequest -Uri "$BASE/tpo/courses" -Method POST -Headers $tpoAuth -Body $c3 -UseBasicParsing | Out-Null
Write-Host "  Course 3: Cloud Computing & DevOps (CS-503)"


Write-Host "`n========== STEP 9: Assign Courses to Students ==========" -ForegroundColor Cyan

# Get course IDs
$courses = (Invoke-WebRequest -Uri "$BASE/tpo/courses" -Method GET -Headers $tpoAuth -UseBasicParsing).Content | ConvertFrom-Json

foreach ($course in $courses) {
    # Rahul -> Advanced Java
    if ($course.code -eq "CS-501") {
        Invoke-WebRequest -Uri "$BASE/tpo/courses/$($course.id)/assign/$($st1.id)" -Method POST -Headers $tpoAuth -UseBasicParsing | Out-Null
        Write-Host "  Assigned Advanced Java to Rahul"
        Invoke-WebRequest -Uri "$BASE/tpo/courses/$($course.id)/assign/$($st2.id)" -Method POST -Headers $tpoAuth -UseBasicParsing | Out-Null
        Write-Host "  Assigned Advanced Java to Priya"
    }
    # Priya, Amit -> Data Science
    if ($course.code -eq "CS-502") {
        Invoke-WebRequest -Uri "$BASE/tpo/courses/$($course.id)/assign/$($st2.id)" -Method POST -Headers $tpoAuth -UseBasicParsing | Out-Null
        Write-Host "  Assigned Data Science to Priya"
        Invoke-WebRequest -Uri "$BASE/tpo/courses/$($course.id)/assign/$($st3.id)" -Method POST -Headers $tpoAuth -UseBasicParsing | Out-Null
        Write-Host "  Assigned Data Science to Amit"
    }
    # Amit -> Cloud Computing
    if ($course.code -eq "CS-503") {
        Invoke-WebRequest -Uri "$BASE/tpo/courses/$($course.id)/assign/$($st3.id)" -Method POST -Headers $tpoAuth -UseBasicParsing | Out-Null
        Write-Host "  Assigned Cloud Computing to Amit"
        Invoke-WebRequest -Uri "$BASE/tpo/courses/$($course.id)/assign/$($st1.id)" -Method POST -Headers $tpoAuth -UseBasicParsing | Out-Null
        Write-Host "  Assigned Cloud Computing to Rahul"
    }
}


Write-Host "`n`n========== ALL DATA SEEDED SUCCESSFULLY! ==========" -ForegroundColor Green
Write-Host @"

Summary of seeded data:
  - 3 Placement Drives (Infosys, TCS, Wipro) - All APPROVED by TPO
  - 7 Student Applications with varied statuses:
      Rahul: Infosys(Shortlisted), TCS(Interviewed)
      Priya: Infosys(Selected), TCS(Interviewed), Wipro(Applied)
      Amit:  TCS(Rejected), Wipro(Shortlisted)
  - 6 Interview Questions by Alumni (Google, Infosys, Amazon, TCS, Wipro, Microsoft)
  - 12 Chat Messages (3 conversations: Rahul-Sneha, Priya-Vikram, Amit-Neha)
  - 3 Courses created and assigned to students
  - Auto-generated Notifications for all activities

"@ -ForegroundColor Yellow
