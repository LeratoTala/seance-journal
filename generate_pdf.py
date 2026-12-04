"""Generate a styled PDF of VIDEO_SCRIPT.md using reportlab."""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT

# ── Colour palette (matches the Gothic Dark theme) ──────────────────────────
BG         = colors.HexColor('#07060a')
EMBER      = colors.HexColor('#e8a64a')
BLOOD      = colors.HexColor('#8f2133')
INK        = colors.HexColor('#ece3d1')
MUTED      = colors.HexColor('#b0a591')
PANEL      = colors.HexColor('#1c1310')
WHITE      = colors.white

OUTPUT = 'VIDEO_SCRIPT.pdf'

doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    leftMargin=2.2*cm, rightMargin=2.2*cm,
    topMargin=2.4*cm,  bottomMargin=2.4*cm,
    title='Séance Journal — Video Script',
    author='Séance Journal',
)

# ── Styles ───────────────────────────────────────────────────────────────────
styles = getSampleStyleSheet()

def style(name, **kw):
    return ParagraphStyle(name, **kw)

S_TITLE = style('Title',
    fontName='Helvetica-Bold', fontSize=22, leading=28,
    textColor=EMBER, alignment=TA_CENTER, spaceAfter=4)

S_SUBTITLE = style('Subtitle',
    fontName='Helvetica-Oblique', fontSize=11, leading=14,
    textColor=MUTED, alignment=TA_CENTER, spaceAfter=18)

S_SECTION = style('Section',
    fontName='Helvetica-Bold', fontSize=13, leading=16,
    textColor=EMBER, spaceBefore=16, spaceAfter=4)

S_TIMING = style('Timing',
    fontName='Helvetica-Bold', fontSize=10, leading=13,
    textColor=BLOOD, spaceBefore=10, spaceAfter=2)

S_STAGE = style('Stage',
    fontName='Helvetica-Oblique', fontSize=10, leading=14,
    textColor=MUTED, leftIndent=12, spaceAfter=4)

S_VO = style('Voiceover',
    fontName='Helvetica-Bold', fontSize=10, leading=14,
    textColor=EMBER, leftIndent=12, spaceAfter=2)

S_VO_TEXT = style('VOText',
    fontName='Helvetica', fontSize=11, leading=16,
    textColor=INK, leftIndent=24, rightIndent=12, spaceAfter=6)

S_BODY = style('Body',
    fontName='Helvetica', fontSize=10, leading=15,
    textColor=INK, spaceAfter=4)

S_BULLET = style('Bullet',
    fontName='Helvetica', fontSize=10, leading=15,
    textColor=INK, leftIndent=16, bulletIndent=6, spaceAfter=3)

S_NOTE_HEAD = style('NoteHead',
    fontName='Helvetica-Bold', fontSize=10, leading=14,
    textColor=EMBER, spaceAfter=2)

S_NOTE = style('Note',
    fontName='Helvetica', fontSize=10, leading=14,
    textColor=MUTED, leftIndent=16, spaceAfter=3)

def rule():
    return HRFlowable(width='100%', thickness=0.5,
                      color=colors.HexColor('#3a2a1a'), spaceAfter=10, spaceBefore=6)

def gap(h=8):
    return Spacer(1, h)

# ── Page background callback ─────────────────────────────────────────────────
def dark_bg(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(BG)
    canvas.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
    # Subtle ember glow at top centre
    canvas.setFillColorRGB(0.18, 0.09, 0.03, alpha=0.5)
    canvas.ellipse(A4[0]/2 - 180, A4[1] - 60, A4[0]/2 + 180, A4[1] + 40, fill=1, stroke=0)
    # Footer
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(MUTED)
    canvas.drawCentredString(A4[0]/2, 1.1*cm, 'Séance Journal  ·  Video Script  ·  github.com/LeratoTala/seance-journal')
    canvas.drawRightString(A4[0] - 2.2*cm, 1.1*cm, f'Page {doc.page}')
    canvas.restoreState()

# ── Shots data ───────────────────────────────────────────────────────────────
shots = [
    {
        'title': 'Shot 1: Hook',
        'timing': '0:00 – 0:08',
        'stage': 'Screen recording: Open the app, show the welcome dialog.',
        'vo': [
            'Most journaling apps give you a blank page and hope you stick with it.',
            'Séance Journal does something different.',
        ],
        'action': 'Click "Enter the séance"',
    },
    {
        'title': 'Shot 2: The Problem',
        'timing': '0:08 – 0:18',
        'stage': 'Show the spirit board with planchette idle.',
        'vo': [
            'It makes forgetting visible. Every entry you write — called a whisper — slowly fades over 30 days. Watch.',
        ],
        'action': 'Click "Summon old spirits" (demo data button)',
    },
    {
        'title': 'Shot 3: The Mechanic',
        'timing': '0:18 – 0:35',
        'stage': 'Show the whispers list — some faded, some clear. Hover a faded one.',
        'vo': [
            'See these? The older ones are blurring and dimming. This one has 3 days left. This one, 12 days.',
            'The app doesn\'t judge — it just shows what\'s slipping away.',
            'You can still read them, but the fade is a reminder: do I want to keep this?',
        ],
        'action': None,
    },
    {
        'title': 'Shot 4: Anchoring',
        'timing': '0:35 – 0:45',
        'stage': 'Click "Anchor" on a whisper, show it glow and stay clear.',
        'vo': [
            'Anchor a whisper, and it never fades. The ones you anchor become your emotional archive — the moments that actually mattered.',
        ],
        'action': None,
    },
    {
        'title': 'Shot 5: The Ritual',
        'timing': '0:45 – 1:00',
        'stage': 'Pick a mood — watch the planchette drift and the prompt update. Write, then summon.',
        'vo': [
            'Writing a whisper is a small ritual. Pick your mood — the planchette drifts to the word.',
            'Notice the prompt changes: "Name what you are carrying right now." The app coaches you without being prescriptive.',
            'Write as much or as little as you want. Then summon it.',
        ],
        'action': 'Submit form — show the new whisper arrive with animation',
    },
    {
        'title': 'Shot 6: The Omens',
        'timing': '1:00 – 1:12',
        'stage': 'Scroll to Omens panel. Open the Deep Insights section.',
        'vo': [
            'The Omens show your patterns — your streak, the moon phase, your emotional tide chart.',
            'Open Deep Insights. When you journal most. What percentage you keep. It never judges — just shows what\'s invisible.',
        ],
        'action': 'Point to tide chart bars and Deep Insights panel',
    },
    {
        'title': 'Shot 7: Themes',
        'timing': '1:12 – 1:22',
        'stage': 'Switch themes live: Ocean → Blood Moon → Parchment.',
        'vo': [
            'Five themes. Gothic Dark for nighttime. Deep Ocean for calm. Blood Moon for intensity. Even Parchment — a light mode for daytime.',
        ],
        'action': None,
    },
    {
        'title': 'Shot 8: Share & Privacy',
        'timing': '1:22 – 1:35',
        'stage': 'Click "Share" on a whisper, show the PNG download.',
        'vo': [
            'Share whispers as styled images — no personal data included.',
            'But by default? Everything stays in your browser. No account. No cloud. No tracking.',
        ],
        'action': None,
    },
    {
        'title': 'Shot 9: The Insight',
        'timing': '1:35 – 1:45',
        'stage': 'Return to whispers list — show a nearly-faded entry.',
        'vo': [
            'Forgetting is part of memory. Séance Journal doesn\'t fight it.',
            'It makes it visible — and asks you to decide what stays.',
        ],
        'action': None,
    },
    {
        'title': 'Shot 10: Call to Action',
        'timing': '1:45 – 1:50',
        'stage': 'Show GitHub link or deployment URL. Fade to logo.',
        'vo': [
            'Built entirely with Kiro. Open source. Try it at leratotala.github.io/seance-journal',
        ],
        'action': None,
    },
]

notes = [
    ('Screen recording', 'OBS Studio or QuickTime at 1920×1080 (1080p)'),
    ('Cursor highlight', 'macOS Accessibility → Pointer, or Mouseposé ($5)'),
    ('Audio', 'Record voiceover separately; iPhone in a quiet room works fine'),
    ('Pacing', 'Slow down on Shot 3 (0:18–0:35) — the fading mechanic is your hook'),
    ('Music', 'Soft ambient drone at 15–20% volume (Uppbeat or Artlist free tier)'),
    ('Text overlays', '"Forgetting, made visible"  ·  "30 days to decide"  ·  "Built with Kiro AI"'),
    ('Export', 'MP4 (H.264), 1080p, 5–10 Mbps, max 2:00'),
]

# ── Build story ───────────────────────────────────────────────────────────────
story = []

# Cover
story.append(gap(10))
story.append(Paragraph('🕯️  Séance Journal', S_TITLE))
story.append(Paragraph('90-Second Video Script', S_SUBTITLE))
story.append(Paragraph('Show the core mechanic, visual polish, and emotional hook in under 2 minutes.',
                        style('Tagline', fontName='Helvetica-Oblique', fontSize=10,
                              textColor=MUTED, alignment=TA_CENTER, spaceAfter=6)))
story.append(gap(4))
story.append(rule())

# Timeline overview table
story.append(Paragraph('Timeline Overview', S_SECTION))
story.append(gap(4))
table_data = [['Shot', 'Timing', 'Key Moment']]
for s in shots:
    table_data.append([s['title'].split(':')[0], s['timing'], s['title'].split(': ', 1)[1]])

tbl = Table(table_data, colWidths=[2.8*cm, 2.8*cm, 10.8*cm])
tbl.setStyle(TableStyle([
    ('BACKGROUND',   (0, 0), (-1, 0),  BLOOD),
    ('TEXTCOLOR',    (0, 0), (-1, 0),  WHITE),
    ('FONTNAME',     (0, 0), (-1, 0),  'Helvetica-Bold'),
    ('FONTSIZE',     (0, 0), (-1, 0),  9),
    ('FONTNAME',     (0, 1), (-1, -1), 'Helvetica'),
    ('FONTSIZE',     (0, 1), (-1, -1), 9),
    ('TEXTCOLOR',    (0, 1), (-1, -1), INK),
    ('BACKGROUND',   (0, 1), (-1, -1), PANEL),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [PANEL, colors.HexColor('#231814')]),
    ('ALIGN',        (0, 0), (-1, -1), 'LEFT'),
    ('VALIGN',       (0, 0), (-1, -1), 'MIDDLE'),
    ('GRID',         (0, 0), (-1, -1), 0.4, colors.HexColor('#3a2a1a')),
    ('LEFTPADDING',  (0, 0), (-1, -1), 8),
    ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ('TOPPADDING',   (0, 0), (-1, -1), 5),
    ('BOTTOMPADDING',(0, 0), (-1, -1), 5),
    ('TEXTCOLOR',    (1, 1), (1, -1),  EMBER),
]))
story.append(tbl)
story.append(gap(16))
story.append(rule())

# Detailed shots
story.append(Paragraph('Detailed Shot List', S_SECTION))

for i, s in enumerate(shots):
    story.append(gap(8))
    story.append(Paragraph(s['title'], S_TIMING))
    story.append(Paragraph(f"⏱  {s['timing']}", style('T2',
        fontName='Helvetica-Oblique', fontSize=9, textColor=MUTED, spaceAfter=4)))
    story.append(Paragraph(f"📽  {s['stage']}", S_STAGE))

    if s['action']:
        story.append(Paragraph(f"→  {s['action']}", style('Act',
            fontName='Helvetica-Oblique', fontSize=9.5, textColor=BLOOD,
            leftIndent=12, spaceAfter=4)))

    story.append(Paragraph('🎙  Voiceover:', S_VO))
    for line in s['vo']:
        story.append(Paragraph(f'"{line}"', S_VO_TEXT))

    if i < len(shots) - 1:
        story.append(HRFlowable(width='100%', thickness=0.3,
                                color=colors.HexColor('#2a1a14'),
                                spaceAfter=4, spaceBefore=4))

story.append(gap(16))
story.append(rule())

# Production notes
story.append(Paragraph('Production Notes', S_SECTION))
story.append(gap(4))
for label, note in notes:
    story.append(Paragraph(f'<b>{label}:</b>', S_NOTE_HEAD))
    story.append(Paragraph(note, S_NOTE))

story.append(gap(16))
story.append(rule())

# Extended cut
story.append(Paragraph('Alternative: 2-Minute Extended Cut', S_SECTION))
story.append(Paragraph('If you have extra time, add these after Shot 6:', S_BODY))
extras = [
    'Show the tide chart updating after adding a new whisper',
    'Show mobile responsive layout (switch to phone screen recording)',
    'Demonstrate the Deep Insights panel detecting a mood pattern',
]
for e in extras:
    story.append(Paragraph(f'•  {e}', S_BULLET))

story.append(gap(24))

# Footer note
story.append(Paragraph(
    'Séance Journal  ·  github.com/LeratoTala/seance-journal  ·  Built with Kiro AI',
    style('Footer', fontName='Helvetica-Oblique', fontSize=9,
          textColor=MUTED, alignment=TA_CENTER)))

# ── Build ─────────────────────────────────────────────────────────────────────
doc.build(story, onFirstPage=dark_bg, onLaterPages=dark_bg)
print(f'✓ PDF written to {OUTPUT}')
