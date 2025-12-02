XPI := convert-to-preprint.xpi

convert-to-preprint: bootstrap.js manifest.json chrome.manifest
	rm -f *.xpi
	zip $(XPI) bootstrap.js manifest.json chrome.manifest

clean:
	rm -f *.xpi

