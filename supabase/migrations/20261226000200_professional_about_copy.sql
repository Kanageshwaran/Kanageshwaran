-- Formalize the existing three public About sections without changing their story or order.
-- Run through the normal database migration process after reviewing the pull request.
-- This migration is idempotent and fails closed if any existing section differs.
-- Canonicalize approved multiline text to LF; CRLF is an equivalent paragraph boundary.
DO $migration$
DECLARE
  section record;
  current_row record;
BEGIN
  FOR section IN
    SELECT id, old_title, new_title, sort_order, old_content, replace(new_content, chr(13)||chr(10), chr(10)) AS new_content FROM (VALUES
    ('5d66a10b-c915-4569-b4d6-9ea6cea306f6'::uuid, $copy$Who I Am$copy$, $copy$Professional Profile$copy$, 1, $copy$I am Kanageshwaran Dhakshinamoorthy, a Computer Science graduate with a strong interest in building reliable, well-structured software systems. My approach to technology is grounded in fundamentals, clarity, and long-term maintainability. I value writing code that is not only functional, but also readable, consistent, and easy to extend. Over time, I have learned that strong engineering practices matter just as much as technical knowledge, especially when projects grow in size and complexity. I am someone who prefers to understand how systems work beneath the surface rather than relying solely on abstractions. This has guided my academic path and the projects I choose to work on. I focus on developing a solid foundation in areas such as data structures, algorithms, databases, operating systems, and networking, because these skills remain relevant across technologies and domains. I am detail-oriented and disciplined in my work, paying close attention to structure, naming, and organization. I enjoy working in environments where learning is continuous and expectations are clear. Collaboration is important to me, and I make an effort to communicate clearly, document decisions, and contribute in ways that support the entire team. My goal is to continue growing as a professional engineer who can be trusted to design, build, and maintain software systems that are dependable, secure, and thoughtfully engineered.$copy$, $copy$I am Kanageshwaran Dhakshinamoorthy, a Computer Science graduate focused on developing reliable, well-structured software systems. My approach is grounded in sound technical fundamentals, clear design, and long-term maintainability. I value code that is readable, consistent, and extensible, and I recognize the importance of disciplined engineering practices as systems grow in complexity.

My academic studies and project work have been guided by an interest in understanding how systems operate beyond their abstractions. I have developed a foundation in data structures, algorithms, databases, operating systems, and networking. I approach my work with attention to detail, organization, and accountability, while valuing clear communication, documentation, and collaboration. My professional goal is to contribute to the development of dependable, secure, and maintainable software systems while continuing to strengthen my technical capabilities.$copy$),
    ('6d19172b-6b10-4f86-92c7-75d98e8a8552'::uuid, $copy$What I Do$copy$, $copy$Technical Focus$copy$, 2, $copy$My work primarily focuses on software engineering, with particular interests in full-stack development and application security. I enjoy working across different layers of a system because it provides a complete understanding of how data flows from the user interface to the backend and database. On the frontend, I focus on building interfaces that are clean, intuitive, and consistent, while keeping components modular and maintainable. I value predictable behavior, accessibility, and simplicity in design. On the backend, I work with APIs, databases, and service layers, paying close attention to data modeling, query efficiency, and clear separation of concerns. Security plays an important role in how I approach development. Through hands-on labs and coursework, I have studied common vulnerabilities and defensive techniques, which has influenced how I design authentication, validation, and database interactions. I am currently building an academic portfolio platform backed by Supabase, transitioning from static data to a fully dynamic database-driven system. This project involves schema design, relational data modeling, query optimization, and UI integration. I enjoy this type of work because it reflects real-world engineering challenges, where correctness, performance, and maintainability must all be balanced. I aim to apply these skills in professional environments where I can contribute to building robust systems and continue learning from experienced engineers.$copy$, $copy$My work focuses on software development, with particular interests in full-stack applications and application security. Working across the interface, backend, and database layers has strengthened my understanding of how data flows through a system and how architectural decisions affect its behavior.

In frontend development, I prioritize intuitive, accessible interfaces and reusable, maintainable components. On the backend, I work with APIs, relational databases, and service layers, emphasizing data modeling, query efficiency, and separation of concerns. Coursework and hands-on security labs have also informed my approach to authentication, input validation, and database interactions.

One practical example is this academic portfolio, which I developed from a static site into a dynamic, database-driven platform backed by Supabase. The project brings together schema design, relational modeling, query optimization, and user interface integration. It demonstrates my interest in balancing correctness, performance, security, and maintainability in software development. I aim to apply these skills in a professional environment, contribute to robust systems, and learn from experienced developers.$copy$),
    ('ca32de66-0234-4807-8507-d7dfb3258b5f'::uuid, $copy$What I’ve Learned$copy$, $copy$Academic and Professional Development$copy$, 3, $copy$My learning journey has been shaped by a combination of coursework, experimentation, and practical problem-solving. Early on, I realized that writing code that works is only the first step; understanding why it works, how it fails, and how it evolves over time is far more important. I remember encountering projects that became difficult to manage because of unclear structure or rushed decisions. Those experiences taught me the value of planning, documentation, and consistency. Through debugging complex issues and working through security labs, I learned how systems behave under stress and how small mistakes can lead to larger failures. Each challenge pushed me to slow down, verify assumptions, and think more critically. I also learned that iteration is essential. Many of my projects improved only after I revisited them, refactored code, and redesigned parts that initially seemed fine. Team-based work reinforced the importance of communication and accountability. Explaining ideas clearly, writing understandable documentation, and aligning with shared goals proved just as important as technical skill. Over time, I’ve learned to view growth as a continuous process rather than a destination. Every project, whether successful or flawed, adds to my understanding. These experiences have shaped how I approach engineering today: with patience, curiosity, and a focus on building software that lasts.$copy$, $copy$My education has been shaped by coursework, experimentation, and practical problem-solving. I have learned that delivering functional code is only one part of software development; understanding its behavior, limitations, and long-term evolution is equally important.

Projects that became difficult to maintain because of unclear structure or rushed decisions taught me the value of planning, documentation, and consistency. Debugging complex issues and completing security labs reinforced the importance of testing assumptions, examining failures, and recognizing how small mistakes can affect an entire system. Revisiting earlier work through refactoring and redesign has also shown me the value of iterative improvement.

Team-based projects strengthened my appreciation for communication, accountability, and alignment with shared objectives. These experiences continue to shape my approach to software development: thoughtful analysis, disciplined implementation, continuous learning, and a commitment to building systems that remain dependable over time.$copy$)
    ) AS revisions(id, old_title, new_title, sort_order, old_content, new_content)
  LOOP
    SELECT a.title, a.sort_order, a.content INTO current_row
    FROM public.about_page a
    WHERE a.id = section.id AND a.is_visible IS TRUE
    FOR UPDATE;

    IF NOT FOUND OR current_row.sort_order IS DISTINCT FROM section.sort_order
       OR NOT (
         (current_row.title IS NOT DISTINCT FROM section.old_title
          AND current_row.content IS NOT DISTINCT FROM section.old_content)
         OR
         (current_row.title IS NOT DISTINCT FROM section.new_title
          AND replace(current_row.content, chr(13)||chr(10), chr(10)) IS NOT DISTINCT FROM section.new_content)
       ) THEN
      RAISE EXCEPTION 'About section % is missing or differs from the reviewed baseline', section.id;
    END IF;

    IF current_row.title IS DISTINCT FROM section.new_title
       OR current_row.content IS DISTINCT FROM section.new_content THEN
      UPDATE public.about_page
      SET title = section.new_title, content = section.new_content
      WHERE id = section.id AND is_visible IS TRUE;
    END IF;
  END LOOP;
END;
$migration$;
