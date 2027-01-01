"""Run with python test.py [URL] and Playwright for Python."""
import shutil
from datetime import datetime, timezone, timedelta
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    # July 1 at 00:30 PDT. The extra hour before Christmas is not another day.
    page=browser.new_page(timezone_id='America/Los_Angeles')
    page.clock.set_fixed_time(datetime(2026,7,1,7,30,tzinfo=timezone.utc))
    page.goto(url)
    assert page.inner_text('#countdown')=='177 days until Christmas'
    for hour,expected in [(7,'1 day until Christmas'),(8,'Merry Christmas!')]:
        page.clock.set_fixed_time(datetime(2026,12,25,hour,30,tzinfo=timezone.utc))
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        assert page.inner_text('#countdown')==expected
    page.close()
    for w,h in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':w,'height':h})
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        base=datetime.fromtimestamp(1100000*1650+12*75+10,timezone.utc)
        page.clock.set_fixed_time(base)
        page.goto(url)
        page.wait_for_function('document.querySelector("#earth").width>300')
        assert not errors,errors
        assert page.inner_text('#city')=='Paris'

        page.click('#play')
        page.click('#speed')
        assert page.inner_text('#speed')=='2×'
        page.click('#list')
        page.get_by_text('Beijing, China').click()
        assert page.inner_text('#city')=='Beijing'
        slider=page.get_by_role('slider')
        assert slider.get_attribute('aria-valuetext')=='Beijing, 18%'
        page.click('#plus')
        page.click('#reset')
        page.click('#language')
        assert page.inner_text('#city')=='北京'
        assert slider.get_attribute('aria-valuetext')=='北京，18%'
        page.click('#share')
        assert '#stop=4' in page.inner_text('article')
        page.evaluate("""Object.defineProperty(navigator, 'clipboard', {
            value: {writeText: async () => { throw new DOMException('Denied', 'NotAllowedError') }}
        })""")
        page.click('article button')
        assert page.evaluate('window.getSelection().toString()') == url+'#stop=4'
        page.click('#close')
        page.reload()
        assert page.inner_text('#city')=='巴黎'
        page.clock.set_fixed_time(base+timedelta(days=1))
        page.wait_for_function("document.querySelector('#city').innerText=='洛杉矶'")
        page.reload()
        assert page.inner_text('#city')=='洛杉矶'
        page.clock.set_fixed_time(base+timedelta(days=1,seconds=75))
        page.wait_for_function("document.querySelector('#city').innerText=='温哥华'")
        page.clock.set_fixed_time(base+timedelta(days=1,seconds=150))
        page.wait_for_function("document.querySelector('#city').innerText=='北极'")
        page.goto(url+'#stop=4')
        page.wait_for_function("document.querySelector('#city').innerText=='北京'")
        page.click('#language')
        page.click('#play')
        page.locator('input').press('End')
        page.wait_for_function("document.querySelector('#city').innerText=='North Pole'")
        assert slider.get_attribute('aria-valuetext')=='North Pole, 100%'
        page.click('#play')
        page.click('#now')
        assert page.is_hidden('#now')
        assert page.inner_text('#city')=='North Pole'
        assert page.inner_text('#speed')=='1×'

        # Reduced motion should keep the initial stop even after a tab wakes.
        page.emulate_media(reduced_motion='reduce')
        page.clock.set_fixed_time(base)
        page.reload()
        assert page.inner_text('#city')=='Paris'
        assert page.get_attribute('#play','aria-label')=='Play'
        page.clock.set_fixed_time(base+timedelta(days=1))
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        assert page.inner_text('#city')=='Paris'
        page.click('#now')
        assert page.inner_text('#city')=='Los Angeles'
        assert page.get_attribute('#play','aria-label')=='Pause'
        assert not errors,errors
        print(w,'passed')
        page.close()
