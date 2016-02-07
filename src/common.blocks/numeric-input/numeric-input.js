/*
using:

$(function() {
	$('input').numeric()
});

$("input).numeric(null, numberInvalid).
Calls numberInvalid if the text in the box is not a valid number.
As null is the first parameter, the default decimal character (“.”) is used (so it'll be integer only)

“,” decimal separator $("input").numeric(",")

Even works in textarea’s. $("textarea").numeric();

positive only: 
$("input").numeric({ negative: false }, function() { 
	alert("No negative values");
	this.value = "";
	this.focus(); 
});

$("input").numeric({
	decimal: false,
	negative: false
}, function() {
	alert("Positive integers only");
	this.value = "";
	this.focus(); 
});

Numbers with up to 2 decimal places:

$("input").numeric({ decimalPlaces: 2 });


remove numeric:

$("#remove").click(function(e) {
	e.preventDefault();

	$("input").removeNumeric();
});

*/