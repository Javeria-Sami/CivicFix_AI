# CivicFix AI — Project Plan

## 1. Vision
Make community issue reporting understandable and accessible, while helping authorized staff organize, review, prioritize and track complaints.

## 2. Problem
Community issues can be reported through disconnected channels. Reports may lack useful descriptions or locations, similar reports can be scattered, and residents may not know the progress of a complaint.

## 3. Goals
1. Let citizens submit a complaint using a simple form, description, optional photo and location.
2. Classify and summarize complaint text/images using AI.
3. Identify possible duplicates using location and text similarity.
4. Recommend a priority with a human-readable explanation.
5. Display complaints on a map.
6. Let authorized staff review, assign and update complaints.
7. Let citizens track status and history.

## 4. Initial categories
Road damage; garbage accumulation; water leakage; drainage problem; damaged streetlight; other.

## 5. Roles
- Citizen: create and view own complaints; optionally view public, privacy-safe reports.
- Authority officer: review complaints, correct AI suggestions, assign teams and update status.
- Administrator: manage staff, categories and system settings.

## 6. Core workflow
Citizen submits description/photo/location → backend validates and stores report → AI proposes category and summary → duplicate service checks nearby similar reports → priority engine recommends priority and rationale → authority reviews and assigns → staff updates status → citizen sees progress.

## 7. MVP scope
Must-have: responsive citizen portal, complaint form, complaint list/detail, text classification and summary, duplicate candidate detection, explainable priority recommendation, map view, authority dashboard, status history, testing and public deployment.

Optional if time permits: voice input, custom computer-vision model, notifications, advanced analytics.

## 8. Out of scope / safeguards
No automatic dispatch, no guarantee of repair, no public exposure of personal contact details, no autonomous final severity decision. AI output must be reviewable by authorized staff.

## 9. Success criteria
A new user can submit a complaint without assistance; the complaint receives a stable tracking ID; AI returns valid structured output or a safe fallback; possible duplicates are shown as candidates rather than silently merged; authorized staff can update status; tests cover successful and invalid flows.
